var profileData = localStorageService.get("userProfileData");
var emailTo = "";
var emailCc = "";
var sub = "";
var note = "";

lssMvcApp.controllerProvider.register("NotifyFirm", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    $scope.completename = localStorageService.get("userProfileData").LastName + "," + localStorageService.get("userProfileData").FirstName;
    commonLssService.setTitle("Notes");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNotes) != 'undefined')
            confirmLeavePage(event, $scope.frmNotes.$dirty, commonLssService.getTarget())
    });

    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });
   
    $scope.MatterInfoLabels = GetScreenLocalizationLabels("MatterInformation");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = localStorageService.get("commonLabels");
    var matterId = sessionStorage.getItem("MatterId") == null ? localStorageService.get("MatterId") : sessionStorage.getItem("MatterId");
    var notesType = localStorageService.get("NotesType");
    var subject = "Budget update required for Matter ID: " + matterId;
    var emailBody = "Please update the budget with anticipated trial costs for matter ID:" + matterId + " \n\n" + $scope.completename + "\n";
    emailBody += localStorageService.get("userProfileData").UserGroupCode + "\n" + localStorageService.get("userProfileData").CompanyName + "\n" + localStorageService.get("userProfileData").UserEmail + "\n";
    $("#notestext").val(emailBody);
    $("#subject").val(subject);
    $scope.EmailTo = localStorageService.get("LeadAttorneyEmail");
    $scope.EmailCc = localStorageService.get("FirmContactEmail");
    $("#emailto").val($scope.EmailTo);
    $("#emailcc").val($scope.EmailCc);
    var selectType = "MAT";
    var notesTypeCd = "non";

    if (notesType === "" ) {
        $.ajax({
            url: getPContactNameForFirmOfficeAPI,
            data: {
                envId: profileData.EnvId,
                iPContactId: $scope.MatterStatusInfo.ContactId
            },
            dataType: "json",
            success: function (result) {
                if (result.length > 0) {
                    $scope.EmailTo = result[0].EmailAddress;
                }
                else {
                    $scope.EmailTo = "";
                }
            }
        });
    }

    $scope.SearchDirectory = function (catCode, boundLabel) {
        $scope.directoryCategoryCode = catCode;
        $scope.boundLabel = boundLabel;
        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });
        $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        if ($scope.boundLabel === "EmailTo") {
            if ($scope.EmailTo !== "") {
                $scope.EmailTo += ";" + employeeObj.emailId;
            }
            else {
                $scope.EmailTo = employeeObj.emailId;
            }
        } 
        else if ($scope.boundLabel === "EmailCc") {
            if ($scope.EmailCc !== "") {
                $scope.EmailCc += ";" + employeeObj.emailId;
            }
            else {
                $scope.EmailCc = employeeObj.emailId;
            }
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
    });

    $scope.saveNotes = function (type) {
        sub = $("#subject").val();
        note = $("#notestext").val();
        emailTo = $("#emailto").val();
        emailCc = $("#emailcc").val();
        var ReportHeader = $("#notesWindow")[0];
        var mailTo = $("#notesWindow").find("#emailto")[0];
        var mailCC = $("#notesWindow").find("#emailcc")[0];
        var mailSubject = $("#notesWindow").find("#subject")[0];
        var mailFrom = localStorageService.get("userProfileData").UserEmail;
        var validator = AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailSubject);
        
        if (validator.validate()) {
            $.ajax({
                url: insertMatterNotesAPI,
                data: {
                    iEnvID: profileData.EnvId,
                    matterId: matterId,
                    typeCode: 'SAT',
                    detailId: 0,
                    notesSeqNbr: 0,
                    subject: sub,
                    body: note,
                    previousNoteId: 0,
                    nextNodeId: 0,
                    lastUpdatedBy: profileData.EmployeeId,
                    privilegeInd: 'N',
                    NoteTask: 'Note',
                    EmailTo: emailTo,
                    EmailCC: emailCc,
                    EmailBCC: ''
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.sendEmail("");
                },
                error: function (result) {
                }
            });
        }
    };

    $scope.sendEmail = function (callFrom) {
        if (emailTo !== null && emailTo !== "" || emailCc !== null && emailCc !== "") {
            $.ajax({
                url: sendemailAPI,
                data: {
                    envId: profileData.EnvId,
                    strTo: emailTo,
                    strFrom: profileData.UserEmail,
                    strCc: emailCc,
                    strBcc: '',
                    strSubject: sub,
                    strBodyMsg: note,
                    matterId: matterId,
                    firmId: 0,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    showLssNotification('Notify Firm', "Successfully emailed.", 'success');
                    window.parent.$("#addNotesDialog").data("kendoWindow").close();
                },
                error: function (result) {
                    showLssNotification('Notify Firm', "Email failed", 'Error');
                    window.parent.$("#addNotesDialog").data("kendoWindow").close();
                }
            });
        }
        else {
            showLssNotification('Notes', $scope.Labels.lblSaveNote, 'success');
        }
    };

    angular.element(document).ready(function () {

    });

    function AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailSubject) {
        var FromEmailVal = commonLssService.getEmailFromAddress(mailFrom.val);
        var validator = $(ReportHeader).kendoValidator({
            rules: {
                ToEmailValidRule: function (input) {
                    var isValid = true;
                    var ToEmailVal = $(mailTo).val();
                    if (input.is("[id=" + $(mailTo)[0].id + "]")) {
                        if (ToEmailVal != "" && !commonLssService.isValidEmailAddress(ToEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                CcEmailValidRule: function (input) {
                    var isValid = true;
                    var CcEmailVal = $(mailCC).val();
                    if (input.is("[id=" + $(mailCC)[0].id + "]")) {
                        if (CcEmailVal != "" && !commonLssService.isValidEmailAddress(CcEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                SubjectRule: function (input) {
                    var isValid = true;
                    var SubVal = $(mailSubject).val();
                    if (input.is("[id=" + $(mailSubject)[0].id + "]")) {
                        if (typeof SubVal == null || SubVal == "")
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                ToEmailValidRule: CommonLabels.lblToEmailValid,
                SubjectRule: CommonLabels.lblSubject,
                CcEmailValidRule: CommonLabels.lblCcEmailValid
            }
        }).data("kendoValidator");
        return validator;
    }
}]);

