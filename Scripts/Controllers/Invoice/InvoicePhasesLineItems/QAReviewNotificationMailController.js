lssMvcApp.controllerProvider.register("QANotifMail", ['$scope', '$controller', '$parse', '$sce', 'commonLssService', '$http', '$window', '$route', '$templateCache', function ($scope, $controller, $parse, $sce, commonLssService, $http, $window, $route, $templateCache) {
    updateTokens();

    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });

    $scope.CommonLabels = localStorageService.get("commonLabels");

    var profileData = localStorageService.get("userProfileData");

    $scope.appUrl = returnAppUrl(true);
           
    var params = commonLssService.getPopupParameters();
    if (params !== undefined) {
        $scope.lettertype = params.contentcode;
        $scope.invoiceId = params.invoiceId;
        $scope.matterId = params.matterId;
        $scope.firmName = params.firmName;
        $scope.claimNo = params.claimNo;
        $scope.daysToWait = params.daysToWait;
    }
    
    $scope.msgString = '';
    $scope.msgSubject = '';
    $scope.EmailNotes = '';
    $scope.ToMail = "";

    var employeeId = 0;

    if ($scope.lettertype == 1) {
        $scope.msgSubject = 'Review Required in LSS for the Invoice id- ' + $scope.invoiceId;
        $scope.msgInvoiceId = 'Invoice ID =' + $scope.invoiceId;
        $scope.msgMatterId = 'Matter ID =' + $scope.matterId;

        $scope.msgString = 'You have been assigned to review below invoice submitted by "' + $scope.firmName + '" law ' +
        'firm for claim number "' + $scope.claimNo + '". Please click on the link provided and ' +
        'review the invoice. Upon completion, click the Complete button and ' +
        'follow the navigation.';
    } else if ($scope.lettertype == 2) {        
        $scope.msgSubject = 'Invoice Approval required in LSS for Invoice id- ' + $scope.invoiceId;
        $scope.msgInvoiceId = 'Invoice ID =' + $scope.invoiceId;
        $scope.msgMatterId = 'Matter ID =' + $scope.matterId;

        $scope.msgString = "You have been assigned to Approve the invoice below that was submitted by the  '" + $scope.firmName + "' law " +
                            "firm for claim number '" + $scope.claimNo + "'. Please click on the appropriate link provided below to  Approve and send the Invoice Recap.";
    } else if ($scope.lettertype == 3) {        
        $scope.msgSubject = 'Pending for your approval and will be finalized after ' + $scope.daysToWait + ' days Invoice Id- ' + $scope.invoiceId;
        $scope.msgInvoiceId = 'Invoice ID =' + $scope.invoiceId;
        $scope.msgMatterId = 'Matter ID =' + $scope.matterId;

        $scope.msgString = "You have been assigned to Review/Approve below invoice submitted by '" + $scope.firmName + "' law " +
                            "firm for claim number '" + $scope.claimNo + "'. Please note that if the invoice is not " +
                            "reviewed / approved within " + $scope.daysToWait + " calendar days, the CSC Auditor (who " +
                            "analyzed this invoice) is authorized to approve the invoice. Please click on the " +
                            "link provided and follow the navigation for the review/ approval process.";
    }

    $.ajax({
        url: GetApproverAndReviewerEmailIDAPI,
        data: {
            invoiceId: $scope.invoiceId,
            letterType: $scope.lettertype
        },
        dataType: "json",
        success: function (result) {            
            $("#ToMail").val(result.EmailId);
            localStorageService.add("QAReviewEmployeeId", result.EmployeeId);
        },
        error: function (result) {
        }
    });

    $scope.SearchDirectory = function (catCode, boundLabel) {
        
        $scope.directoryCategoryCode = catCode;
        $scope.boundLabel = boundLabel;
        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });
        $scope.directoryWindow.title("Directory Search");
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '', '', '', $scope.invoiceId, $scope.lettertype);
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        
        var mappedLabel = $parse($scope.boundLabel);

        if ($scope.boundLabel !== '') {
            mappedLabel.assign($scope, employeeObj.emailId);
        }

        localStorageService.add("QAReviewEmployeeId", employeeObj.employeeId);

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
    });

    $scope.sendEmail = function () {
        var ToEmailVal = "";
        var CcEmailVal = "";
        var BcCMailVal = "";
        
        var validator = $("#MAForm").kendoValidator({
            rules: {
                ToEmailRule: function (input) {
                    var isValid = true;
                    var ToEmail = $('#ToMail').val();
                    if (input.is("[id=ToMail]")) {
                        if (typeof ToEmail == null || ToEmail == "")
                            isValid = false;
                    }
                    return isValid;
                },
                ToEmailValidRule: function (input) {

                    var isValid = true;
                    ToEmailVal = $('#ToMail').val();
                    if (input.is("[id=ToMail]")) {
                        if (ToEmailVal != "" && !commonLssService.isValidEmailAddress(ToEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                CcEmailValidRule: function (input) {
                    var isValid = true;
                    CcEmailVal = $('#MailCC').val();
                    if (input.is("[id=MailCC]")) {
                        if (CcEmailVal != "" && !commonLssService.isValidEmailAddress(CcEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                BcCMailValidRule: function (input) {
                    var isValid = true;
                    BcCMailVal = $('#MailBCC').val();
                    if (input.is("[id=MailBCC]")) {
                        if (BcCMailVal != "" && !commonLssService.isValidEmailAddress(BcCMailVal))
                            isValid = false;
                    }
                    return isValid;
                },
            },
            messages: {
                ToEmailRule: CommonLabels.lblToEmailValid,
                ToEmailValidRule: CommonLabels.lblToEmailValid,
                CcEmailValidRule: CommonLabels.lblCcEmailValid,
                BcCMailValidRule: CommonLabels.lblBcCMailValid,
            }

        }).data("kendoValidator");

        
        
        if (validator.validate()) {
                        
            var bodyMsg = document.getElementById('bodyMsg');

            $.ajax({
                url: sendemailAPI,
                data: {
                    envId: profileData.EnvId,
                    strTo: ToEmailVal,
                    strFrom: profileData.UserEmail,
                    strCc: CcEmailVal,
                    strBcc: BcCMailVal,
                    strSubject: $('#Subject').val(),
                    strBodyMsg: bodyMsg.innerHTML,
                    matterId: $scope.matterId,
                    firmId: 0,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {                    
                    localStorageService.add("QAReviewMailSent", "OK");
                    $("#dialogQAReviewNotification").data("kendoWindow").close();
                },
                error: function (result) {
                    bootbox.dialog({
                        message: "Email notes failed",
                        title: "Notes",
                        buttons: {
                            Ok: {
                                label: $scope.LabelsCommon.lblCOk,
                                callback: function () { return; }
                            }
                        }
                    });
                }
            });
        }
    };
}]);