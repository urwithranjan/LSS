var profileData = localStorageService.get("userProfileData");
var idx = -1;
var emailTo = "";
var emailCc = "";
var emailbCc = "";
var sub = "";
var note = "";
var blindcorboncopy = "";

lssMvcApp.controllerProvider.register("NotesCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    $scope.completename = localStorageService.get("userProfileData").LastName + "," + localStorageService.get("userProfileData").FirstName;
    $scope.lawFirmContactFromBudget = localStorageService.get("LawFirmContactFromBudget");
    localStorageService.remove('LawFirmContactFromBudget');
    if (typeof $scope.lawFirmContactFromBudget === 'undefined') {
        $scope.lawFirmContactFromBudget = '';
    }

    var currentDate = new Date();
    var day = currentDate.getDate();
    var month = currentDate.getMonth() + 1;
    var year = currentDate.getFullYear();
    $scope.date = month + "/" + day + "/" + year;
    commonLssService.setTitle("Notes");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNotes) != 'undefined')
            confirmLeavePage(event, $scope.frmNotes.$dirty, commonLssService.getTarget())
    });

    var searchDirScope = $scope.$new();

    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });

    var params = commonLssService.getPopupParameters();
    if (params != undefined)
        var _popupIndicator = params.popupIndicator;

    if (_popupIndicator === "POPUP") {
        $('#btnClose').hide();
    }
    
    $scope.ShowMatterorExceptionnotestoLawFirm = "N";
    
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
 
    $scope.ShowMatterorExceptionnotestoLawFirm = systemParentCoOptions[0].ShowMatterorExceptionnotestoLawFirm;
    if (systemParentCoOptions[0].ShowMatterorExceptionnotestoLawFirm == "N") {
        $("#dontshowlawfirm").prop("checked", true);
       //$("#dontshowlawfirm").prop("disabled", true);
    }
    else {
        $("#dontshowlawfirm").prop("checked", false);
    }
    $scope.currentSelection = "";
    $scope.isGroupingShowed = false;
    $scope.showcheckboxadd = true;
    $scope.showcheckboxedit = true;
    $scope.notesTypeCmbDisabled = false;
    $scope.showAuthor = false;
    $scope.showNotesTask = false;
  
    $scope.dataNoteTask = [{ text: "Note", value: "Note" },
        { text: "Task", value: "Task" }];
    $scope.NotePriority = [{ text: "Low", value: "Low" },
    { text: "Medium", value: "Medium" }, { text: "High", value: "High" }];


    if (profileData.CompanyTypeCode === "L") {
        $scope.showcheckboxadd = false;
        $scope.showcheckboxedit = false;
    }

    SetFocus('dontshowlawfirm', 4000, 1);
    if (systemParentCoOptions[0].ShowMatterorExceptionnotestoLawFirm == "N") {
        
    if (profileData.CompanyTypeCode === "L") {
        $("#dontshowlawfirm").prop("checked", false);
    }
    else
        $("#dontshowlawfirm").prop("checked", true);
    }
    else
        $("#cbDoNotShowToLF").prop("checked", false);
    $scope.MatterInfoLabels = GetScreenLocalizationLabels("MatterInformation");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = localStorageService.get("commonLabels");

    var matterId = sessionStorage.getItem("MatterId") == null ? localStorageService.get("MatterId") : sessionStorage.getItem("MatterId");
    var notesType = localStorageService.get("NotesType");
    var notesId = localStorageService.get("NotesId");
    $scope.MatName = sessionStorage.getItem("MatterName") == null ? localStorageService.get("MatterName") : sessionStorage.getItem("MatterName");
    $scope.matId = matterId;

    if (notesId) {
        notesId = parseInt(notesId);
    }

    var detailId = 0;
    var selectType = "MAT";
    var notesTypeCd = "non";

    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
            if ($scope.ParentCompanyName === "GAIC") {
                $("#dontshowlawfirm").prop("checked", true);
                $("#dontshowlawfirm").prop("disabled", true);
            }
            if ($scope.ParentCompanyName === "USAA") {
                $("#dontshowlawfirm").prop("checked", false);
            }
        },
        error: function (result) {
        }
    });

    if ((notesType === "Budget" || notesType === "Staffing") && ($scope.ParentCompanyName !== "GAIC")) {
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

    if (notesType === "Budget") {

        //Budget screen Notes integration
        selectType = "BUD";
        notesTypeCd = "BUD";
        $scope.BudgetNotesData = [];
        $scope.BudgetNotesData = localStorageService.get("BudgetNotesData");
        if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
            detailId = $scope.BudgetNotesData[0];
            var notesInd = $scope.BudgetNotesData[1];
            notesTypeCd = $scope.BudgetNotesData[2];
            $scope.notesTypeCmbDisabled = true;

            if (notesInd === "N") {
                $scope.shownotesgrid = false;
                $scope.showaddnotes = true;
                $scope.showrespondnotes = false;
                $scope.showeditnotes = false;
            }
            else if (notesInd === "Y") {
                $scope.shownotesgrid = true;
                $scope.showaddnotes = false;
                $scope.showrespondnotes = false;
                $scope.showeditnotes = false;
            }
            //Budget screen Notes integration
        }
    }
        //added by rahul for BudgetByCompany notes
    else if (notesType === "BudgetByCompany") {

        //Budget screen Notes integration
        selectType = "BCO";
        notesTypeCd = "BCO";
        $scope.BudgetNotesData = [];
        $scope.BudgetNotesData = localStorageService.get("BudgetNotesData");
        if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
            detailId = $scope.BudgetNotesData[0];
            var notesInd = $scope.BudgetNotesData[1];
            notesTypeCd = $scope.BudgetNotesData[2];
            $scope.notesTypeCmbDisabled = true;

            if (notesInd === "N") {
                $scope.shownotesgrid = false;
                $scope.showaddnotes = true;
                $scope.showrespondnotes = false;
                $scope.showeditnotes = false;
            }
            else if (notesInd === "Y") {
                $scope.shownotesgrid = true;
                $scope.showaddnotes = false;
                $scope.showrespondnotes = false;
                $scope.showeditnotes = false;
            }
            //Budget screen Notes integration
        }
    }
    else if (notesType === "Notes") {
        $scope.shownotesgrid = true;
        $scope.showaddnotes = false;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.showNotesTask = true;

    }
    else if (notesType === "SettlementStatus") {
        $scope.shownotesgrid = true;
        $scope.showaddnotes = false;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        detailId = localStorageService.get("StlmntId");
        $scope.notesTypeCmbDisabled = true;
        notesTypeCd = "STL";
        selectType = "STL";
    }
    else if (notesType === "Staffing") {
        $scope.shownotesgrid = true;
        $scope.showaddnotes = false;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "STF";
        notesTypeCd = "STF";
    }
    else if (notesType === "ApproachTrailRpt") {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "SAT";
        notesTypeCd = "SAT";
    }
    else if (notesType === "AttorneyRating") {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "ATE";
        notesTypeCd = "ATE";
    }
    else if (notesType === "CaseAssesment") {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "PLN";
        notesTypeCd = "PLN";
    }
    else if (notesType === "InterimRpt") {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "COE";
        notesTypeCd = "COE";
    }
    else if (notesType === "ClaimDepartment") {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.notesTypeCmbDisabled = true;
        selectType = "CDE";
        notesTypeCd = "CDE";
    }

    $scope.enablerespondbtn = true;
    $('#respondNotesBtn').css('opacity', '.5');
    $('#editNotesBtn').css('opacity', '.5');
    $('#btnDelNote').css('opacity', '.5');
    $scope.enableeditbtn = true;
    $scope.enableDelBtn = true;
    $scope.notesId = "";

    //Start - Type ComboBox Data
    $scope.GetRefTypeCodes = {
        transport: {
            read: function (options) {
                if ((notesType === "Budget") || (notesType === "AttorneyRating") || (notesType === "BudgetByCompany") || (notesType === "ClaimDepartment")) {
                    $.ajax({
                        url: getRefTypeCodes,
                        data: { iEnvID: profileData.EnvId },
                        dataType: "json",
                        //async: false,
                        cache: true,
                        success: function (result) {
                            result.unshift({ "Code": "0", "Desc": "Select Notes Type" });
                            //TODO: RajnarayananV - Revisit the following in case Add notes invoked from other views
                            idx = result.map(function (x) { return x.Code; }).indexOf(selectType);
                            if (notesType === "AttorneyRating" || notesType === "ClaimDepartment") {
                                var notesCombo = $("#NotesTypeComboBox").data("kendoComboBox");
                                notesCombo.select(idx);
                            }
                            if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
                                $('#emailbcc').val(profileData.UserEmail);
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
                else {
                    $.ajax({
                        url: getRefTypeCodesForAdd,
                        data: { iEnvID: profileData.EnvId },
                        dataType: "json",
                        //async: false,
                        cache: true,
                        success: function (result) {
                            result.unshift({ "Code": "0", "Desc": "Select Notes Type" });
                            //TODO: RajnarayananV - Revisit the following in case Add notes invoked from other views
                            idx = result.map(function (x) { return x.Code; }).indexOf(selectType);
                            var notesCombo = $("#NotesTypeComboBox").data("kendoComboBox");
                            notesCombo.select(idx);
                            options.success(result);
                            if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
                                $('#emailbcc').val(profileData.UserEmail);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }

            }
        },
        requestEnd: function (e) {

            if (notesType === "Budget" || notesType === "BudgetByCompany") {
                if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
                    if ($("#NotesTypeComboBox").data("kendoComboBox") !== 'undefined')
                        ($("#NotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                            return dataItem.Code === $scope.BudgetNotesData[2];
                        })
                }
            }

        }
    };
    //End - Type ComboBox Data
    
    //Notes grid options
    $scope.NotesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Notes Grid Export', 'matterNotesGrid'));
    $scope.LoadNotesGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getMatterNotesAPI,
                    data: {
                        envId: profileData.EnvId,
                        headerStr: 'Date',
                        dirMatId: matterId,
                        typeCd: notesTypeCd,
                        detail: detailId,
                        companyTypeCd: profileData.CompanyTypeCode
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $scope.enablerespondbtn = true;
                        $('#respondNotesBtn').css('opacity', '.5');
                        $('#editNotesBtn').css('opacity', '.5');
                        $('#btnDelNote').css('opacity', '.5');
                        $scope.enableeditbtn = true;
                        $scope.enableDelBtn = true;
                        $scope.$apply();
                    }
                });
            }
        },
        pageSize: $scope.NotesGridOptions.pageable.pageSize,
        //serverPaging: true,
        schema: {
            model: {
                id: "NoteID",

                fields: {
                    NoteID: {
                        type: "number"
                    },
                    NoteMatID: {
                        type:"number"
                    },
                    NotesDt: {
                        type: "string"
                    },
                    Author: {
                        type: "string"
                    },
                    NotesReferenceTypeDesc: {
                        type: "string"
                    },
                    NotesSubject: {
                        type: "string"
                    },
                    NotesBody: {
                        type: "string"
                    },
                   EmailTo: {
                        type: "string"
                    },
                    EmailCC: {
                        type: "string"
                    },
                    EmailBCC: {
                        type: "string"
                    },
                    NotesPriority: {
                        type: "string"
                    }

                }
            }
        }
    });

    $scope.NotesGridOptions.dataSource = $scope.LoadNotesGrid;
    $scope.NotesGridOptions.autoBind = true;
    $scope.NotesGridOptions.selectable = "row";
    $scope.NotesGridOptions.columns = [{ field: "NoteID" },
        { field: "NoteMatID", title: $scope.Labels.lblNotesMatterId, width: "15%", template: "#= kendo.toString(NoteMatID) #" },
        { field: "NotesDt", title: $scope.Labels.grdColDate, width: "10%", template: "#= kendo.toString(NotesDt) #" },
                                       { field: "Author", title: $scope.Labels.grdColAuthor, width: "15%" },
                                       { field: "NotesReferenceTypeDesc", title: $scope.Labels.grdColType, width: "10%" },
                                       { field: "NotesSubject", title: $scope.Labels.grdColSubject, width: "15%" },
                                       { field: "NotesBody", template: kendo.template($("#notes-template").html()), title: $scope.Labels.grdColText, width: "35%" },
                                       { field: "NotesTask", title: $scope.Labels.lblNotesTaskTypeComboBox, width: "15%", hidden: !$scope.showNotesTask, menu: $scope.showNotesTask },
                                       { field: "EmailTo", title: $scope.Labels.grdColMailTo, width: "13%" },
                                       { field: "EmailCC", title: $scope.Labels.grdColMailCC, width: "13%" },
                                       { field: "EmailBCC", title: $scope.Labels.grdColMailBCC, width: "15%" },
                                       { field: "NotesPriority", title: $scope.Labels.lblNotesPriorityComboBox, width: "15%", template: kendo.template($("#NotePrioritytemp").html()) }]

    //End - Notes grid options

    //On row select of matter notes grid
    $scope.onSelectNotes = function () {
        $scope.enablerespondbtn = false;
        $scope.showAuthor = false;
        $('#respondNotesBtn').css('opacity', '1');
        $scope.enableeditbtn = false;
        $('#editNotesBtn').css('opacity', '1');
        if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
        $('#editemailbcc').val(profileData.UserEmail);
        if (localStorageService.get("userProfileData").CompanyTypeCode === "D" && localStorageService.get("userProfileData").UserGroupCode === "ADMINISTRATOR") {
            $('#btnDelNote').css('opacity', '1');
            $scope.enableDelBtn = false;
        }

        var grid = $("#matterNotesGrid").data("kendoGrid");
        var selectedRow = grid.dataItem(grid.select());
        if (!selectedRow.NotesSubject.match("^Re:")) {
            $("#ressubject").val("Re: " + selectedRow.NotesSubject);
        }
        else {
            $("#ressubject").val(selectedRow.NotesSubject);
        }

        $("#editsubject").val(selectedRow.NotesSubject);
        $("#editnotestext").val(selectedRow.NotesBody);
        $scope.notesId = selectedRow.NoteID;
        $scope.CurPriviledgeInd = selectedRow.PriviledgeInd;

        $("#editNotesPriorityComboBox").data("kendoComboBox").value(selectedRow.NotesPriority);
        $("#resNotesPriorityComboBox").data("kendoComboBox").value(selectedRow.NotesPriority);

        $scope.currentSelection = selectedRow.NotesReferenceTypeCd;
        if ($scope.showNotesTask) {
            $("#resNotesTaskTypeComboBox").data("kendoComboBox").value(selectedRow.NotesTask);
            $("#editNotesTaskTypeComboBox").data("kendoComboBox").value(selectedRow.NotesTask);
        }
    };
    //End - On row select of matter notes grid

    //On click add notes button
    $scope.addNotesBtn = function () {
        if ($scope.showNotesTask)
            $("#NotesTaskTypeComboBox").data("kendoComboBox").value("Note");
        $scope.shownotesgrid = false;
        $scope.showaddnotes = true;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = false;
        $scope.showAuthor = false;
        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
                if ($("#NotesTypeComboBox").data("kendoComboBox") !== 'undefined')
                    ($("#NotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                        return dataItem.Code === $scope.BudgetNotesData[2];
                    })
            }
        }
        else {
            var notesCombo = $("#NotesTypeComboBox").data("kendoComboBox");
            notesCombo.select(idx);
        }
        if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
        $('#emailbcc').val(profileData.UserEmail);
    };
    //End - On click add notes button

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
        var mappedLabel = $parse($scope.boundLabel);

        if ($scope.boundLabel !== '') {
            mappedLabel.assign($scope, employeeObj.emailId);
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
    });

    //On click respond to notes button
    $scope.respondNotesBtn = function () {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = false;
        $scope.showrespondnotes = true;
        $scope.showeditnotes = false;
        $scope.showAuthor = false;
        if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
        $('#resemailbcc').val(profileData.UserEmail);

        if ($scope.ParentCompanyName === "USAA") {
            $.ajax({
                url: getPrimaryAndBillingEmailId,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    matterId: matterId,
                },
                dataType: "json",
                success: function (result) {
                    if (profileData.CompanyTypeCode === "L") {
                        $('#resemailto').val(result[3].EmailAddress);
                        $('#resemailcc').val(result[2].EmailAddress);
                    } else {
                        $('#resemailto').val(result[1].EmailAddress);
                        $('#resemailcc').val(result[0].EmailAddress);
                    }
                },
                error: function (result) {
                }
            });
        }


        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
                if ($("#resNotesTypeComboBox").data("kendoComboBox") !== 'undefined') {
                    
                    if ($scope.CurPriviledgeInd == 'Y') {
                        $("#responddontshowlawfirm").prop("checked", true);
                    }
                    else
                        $("#responddontshowlawfirm").prop("checked", false);

                    ($("#resNotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                        return dataItem.Code === $scope.BudgetNotesData[2];
                    })
                }
            }
        }
        else {
            if ($("#resNotesTypeComboBox").data("kendoComboBox") !== 'undefined') {
                if ($scope.CurPriviledgeInd == 'Y') {
                    $("#responddontshowlawfirm").prop("checked", true);
                }
                else
                    $("#responddontshowlawfirm").prop("checked", false);

                ($("#resNotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                    return dataItem.Code === $scope.currentSelection;
                })
            }
        }

        // LSS-6863
        if ($scope.ParentCompanyName === "GAIC") {
            $("#responddontshowlawfirm").prop("disabled", true);
        }
    };
    //End - On click respond to notes button

    //On click delete notes button
    $scope.delNotes = function () {
        $.ajax({
            url: deleteMatterNoteAPI,
            data: {
                iEnvID: profileData.EnvId,
                notesId: $scope.notesId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.LoadNotesGrid.read();
                $scope.NotesGridOptions.dataSource.page(1);
                $("#matterNotesGrid").data("kendoGrid").dataSource.read();
                $scope.enablerespondbtn = true;
                $('#respondNotesBtn').css('opacity', '.5');
                $('#editNotesBtn').css('opacity', '.5');
                $('#btnDelNote').css('opacity', '.5');
                $scope.enableeditbtn = true;
                $scope.enableDelBtn = true;
            },
            error: function (result) {
                //Show a status message that operation has been failed !
            }
        });
    };
    //End - On click delete notes button

    //On click edit notes button
    $scope.editNotesBtn = function () {
        $scope.shownotesgrid = false;
        $scope.showaddnotes = false;
        $scope.showrespondnotes = false;
        $scope.showeditnotes = true;
        $scope.showAuthor = false;
        if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y") 
        $('#editemailbcc').val(profileData.UserEmail);

        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            if ($scope.BudgetNotesData !== null && $scope.BudgetNotesData !== undefined) {
                if ($("#editNotesTypeComboBox").data("kendoComboBox") !== 'undefined') {
                    
                    if ($scope.CurPriviledgeInd == 'Y') {
                        $("#editdontshowlawfirm").prop("checked", true);
                    }
                    else
                        $("#editdontshowlawfirm").prop("checked", false);

                    ($("#editNotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                        return dataItem.Code === $scope.BudgetNotesData[2];
                    })
                }
            }
        }
        else {
            if ($("#editNotesTypeComboBox").data("kendoComboBox") !== 'undefined') {
                if ($scope.CurPriviledgeInd == 'Y') {
                    $("#editdontshowlawfirm").prop("checked", true);
                }
                else
                    $("#editdontshowlawfirm").prop("checked", false);

                ($("#editNotesTypeComboBox").data("kendoComboBox")).select(function (dataItem) {
                    return dataItem.Code === $scope.currentSelection;
                })
            }
        }

        // LSS-6863
        if ($scope.ParentCompanyName === "GAIC") {
            $("#editdontshowlawfirm").prop("disabled", true);
        }
    };
    //End - On click edit notes button

    //_popupIndicator is fetched from URL. It will have the value Notes from To do screen,
    // from all other places it will have other values.
    if (_popupIndicator === "Notes") {
        $("#btnNoteBack").show();
    }
    else {
        $("#btnNoteBack").hide();
    }
    $scope.editNotesBack = function () {
        localStorageService.add("ComBackFromNotePage", "0");
        window.history.go(-1);
    };

    //On cancel add/respond view
    function fnCancelNotes() {
        if (localStorageService.get("NotesType") == "Notes") {
            localStorageService.add("ComBackFromNotePage", "0");
            //LSS-3715
            $scope.shownotesgrid = true;
            $scope.showaddnotes = false;
            $("#emailto").val("");
            $("#emailcc").val("");
            $("#emailbcc").val("");
            $("#subject").val("")
            $("#notestext").val("");
            $("#resemailto").val("");
            $("#resemailcc").val("");
            $("#resemailbcc").val("");
            $("#ressubject").val("")
            $("#resnotestext").val("");
            $("#editemailto").val("");
            $("#editemailcc").val("");
            $("#editemailbcc").val("");
            $("#editsubject").val("")
            $("#editnotestext").val("");
            $scope.showrespondnotes = false;
            $scope.showeditnotes = false;

            if (localStorageService.get("RedirectTODO") === "Y") {
                localStorageService.remove("RedirectTODO");
                window.location.href = returnFullUrl("Tools/Todo/");
            }
            else {
                $scope.LoadNotesGrid.read();
                $scope.NotesGridOptions.dataSource.page(1);
                $("#matterNotesGrid").data("kendoGrid").dataSource.read();
            }
        }
        else {
            $("#emailto").val("");
            $("#emailcc").val("");
            $("#emailbcc").val("");
            $("#subject").val("")
            $("#notestext").val("");
            $("#resemailto").val("");
            $("#resemailcc").val("");
            $("#resemailbcc").val("");
            $("#ressubject").val("")
            $("#resnotestext").val("");
            $("#editemailto").val("");
            $("#editemailcc").val("");
            $("#editemailbcc").val("");
            $("#editsubject").val("")
            $("#editnotestext").val("");
            $scope.LoadNotesGrid.read();
            $scope.NotesGridOptions.dataSource.page(1);
            $scope.shownotesgrid = true;
            $scope.showaddnotes = false;
            $scope.showrespondnotes = false;
            $scope.showeditnotes = false;
            $scope.showAuthor = false;
            $("#matterNotesGrid").data("kendoGrid").dataSource.read();
            $scope.enablerespondbtn = true;
            $('#respondNotesBtn').css('opacity', '.5');
            $scope.enableeditbtn = true;
            $scope.enableDelBtn = true;
            $('#editNotesBtn').css('opacity', '.5');
            $('#btnDelNote').css('opacity', '.5');
        }
    }

    $scope.cancelNotes = function () {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            fnCancelNotes();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                        }
                    }
                }
            });
        }
        else
            fnCancelNotes();
    };
    //End - On cancel add/respond view    

    //Add Notes - Ajax Call
    $scope.saveNotes = function () {
        //Perform validations before Add Notes
        var typ = $("#NotesTypeComboBox").val();

        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            typ = notesTypeCd;
        }
        sub = $("#subject").val();
        note = $("#notestext").val();
        emailTo = $("#emailto").val();
        emailCc = $("#emailcc").val();
        emailbCc = $("#emailbcc").val();
        
        var ReportHeader = $("#notesWindow")[0];
        var mailFrom = $("#notesWindow").find("#emailfrom")[0];
        var mailTo = $("#notesWindow").find("#emailto")[0];
        var mailCC = $("#notesWindow").find("#emailcc")[0];
        var mailBCC = $("#notesWindow").find("#emailbcc")[0];
        var mailSubject = $("#notesWindow").find("#subject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;
        
        var validator = AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        
        if (validator.validate()) {
            $.ajax({
                url: insertMatterNotesAPI,
                data: {
                    iEnvID: profileData.EnvId,
                    matterId: matterId,
                    typeCode: typ,
                    detailId: detailId,
                    notesSeqNbr: 0,
                    subject: sub,
                    body: note,
                    previousNoteId: 0,
                    nextNodeId: 0,
                    lastUpdatedBy: profileData.EmployeeId,
                    privilegeInd: $("#dontshowlawfirm").is(':checked') ? "Y" : "N",
                    NoteTask: $("#NotesTaskTypeComboBox").data("kendoComboBox") == null ? 'Note' : $("#NotesTaskTypeComboBox").data("kendoComboBox").value() || 'Note',
                    Priority: $("#NotesPriorityComboBox").data("kendoComboBox") == null ? 'Low' : $("#NotesPriorityComboBox").data("kendoComboBox").value() || 'Low',
                    EmailTo: emailTo,
                    EmailCC: emailCc,
                    EmailBCC: emailbCc
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //Clear controls and go back to GridView and refresh the grid.
                    $scope.sendEmail("");
                    $("#emailto").val("");
                    $("#emailcc").val("");
                    $("#emailbcc").val("");
                    $("#subject").val("")
                    $("#notestext").val("");
                    fnCancelNotes();
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                    $("#emailto").val("");
                    $("#emailcc").val("");
                    $("#emailbcc").val("");
                    $("#subject").val("")
                    $("#notestext").val("");
                }
            });
        }
    };
    //Add Notes - Ajax Call  

    //Send Email - Ajax Call
    $scope.sendEmail = function (callFrom) {
        var MatterName = sessionStorage.getItem("MatterName") == null ? "Matter: " + localStorageService.get("MatterName") : "Matter: " + sessionStorage.getItem("MatterName");
        var MatterId = sessionStorage.getItem("MatterId") == null ? "Matter Id: " + localStorageService.get("MatterId") : "Matter Id: " + sessionStorage.getItem("MatterId");
        var ClaimNumber = sessionStorage.getItem("ClaimNumber") == null || sessionStorage.getItem("ClaimNumber") == "" ? "Claim Number: " + localStorageService.get("ClaimNumber"): "Claim Number: " + sessionStorage.getItem("ClaimNumber"); //LSS-14514
        var ClaimRep = sessionStorage.getItem("ClaimRep") == null || sessionStorage.getItem("ClaimRep") == "undefined" ? "Claim Rep: " + localStorageService.get("ClaimRep") : "Claim Rep: " + sessionStorage.getItem("ClaimRep"); //LSS-14514
        var SenderName = sessionStorage.getItem("userProfileData") == null ? "Sender: " + localStorageService.get("userProfileData").LastName + "," + localStorageService.get("userProfileData").FirstName : "Sender: " + sessionStorage.getItem("userProfileData"); //LSS-14500
        if (emailTo !== null && emailTo !== "" || emailCc !== null && emailCc !== "") {
            var bodyText = "Type: " + $("#NotesTypeComboBox option:selected").text();
            if ($scope.showNotesTask) {
                bodyText = bodyText + "</br>" + "Task/Note: " + ($("#" + callFrom + "NotesTaskTypeComboBox").data("kendoComboBox").value() || 'Note');
            }
            bodyText = bodyText + "</br>" + "Priority: " + ($("#" + callFrom + "NotesPriorityComboBox").data("kendoComboBox").value() || 'Low');
            bodyText = bodyText + "</br>" + MatterName;
            bodyText = bodyText + "</br>" + MatterId;
            bodyText = bodyText + "</br>" + ClaimNumber;
            bodyText = bodyText + "</br>" + ClaimRep;
            bodyText = bodyText + "</br>" + SenderName; //LSS-14500
            bodyText = bodyText + "</br></br>" + "Text :" + note;

            $.ajax({
                url: sendemailAPI,
                data: {
                    envId: profileData.EnvId,
                    strTo: emailTo == null ? "" : emailTo,
                    strFrom: profileData.UserEmail,
                    strCc: emailCc,
                    strBcc: emailbCc,
                    strSubject: sub,
                    strBodyMsg: bodyText,
                    matterId: sessionStorage.getItem("MatterId") == null ? localStorageService.get("MatterId") : sessionStorage.getItem("MatterId"),
                    firmId: localStorageService.get("_firmId"),
                    lastUpdatedBy: profileData.EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //Clear controls and Go back to GridView and refresh the grid ! ?
                    showLssNotification('', $scope.Labels.lblSaveMail, 'success');
                    $scope.cancelNotes();
                },
                error: function (result) {
                    showLssNotification('', "Email notes failed", 'Error');
                }
            });
        }
        else {
            showLssNotification('', $scope.Labels.lblSaveNote, 'success');
            $scope.cancelNotes();
        }
    };
    //Send Email - Ajax Call 

    //Respond to notes
    $scope.respondNotes = function () {
        //Perform validations before Respond to Notes
        var typ = $("#resNotesTypeComboBox").val();
        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            typ = notesTypeCd;
        }
        sub = $("#ressubject").val();
        note = $("#resnotestext").val();
        emailTo = $("#resemailto").val();
        emailCc = $("#resemailcc").val();
        emailbCc = $("#resemailbcc").val();

        var ReportHeader = $("#RespondWindow")[0];
        var mailFrom = $("#RespondWindow").find("#resemailfrom")[0];
        var mailTo = $("#RespondWindow").find("#resemailto")[0];
        var mailCC = $("#RespondWindow").find("#resemailcc")[0];
        var mailBCC = $("#RespondWindow").find("#resemailbcc")[0];
        var mailSubject = $("#RespondWindow").find("#ressubject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;

        var validator = AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        
        if (validator.validate()) {
            $.ajax({
                url: insertMatterNotesAPI,
                data: {
                    iEnvID: profileData.EnvId,
                    matterId: matterId,
                    typeCode: typ,
                    detailId: detailId,
                    notesSeqNbr: 0,
                    subject: sub,
                    body: note,
                    previousNoteId: 0,
                    nextNodeId: 0,
                    lastUpdatedBy: profileData.EmployeeId,
                    privilegeInd: $("#responddontshowlawfirm").is(':checked') ? "Y" : "N",
                    NoteTask: $("#resNotesTaskTypeComboBox").data("kendoComboBox") == null ? 'Note' : $("#resNotesTaskTypeComboBox").data("kendoComboBox").value() || 'Note',
                    Priority: $("#resNotesPriorityComboBox").data("kendoComboBox") == null ? 'Low' : $("#resNotesPriorityComboBox").data("kendoComboBox").value() || 'Low',
                    EmailTo: emailTo,
                    EmailCC: emailCc,
                    EmailBCC: emailbCc
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //Clear controls and go back to GridView and refresh the grid.
                    $scope.sendEmail("res");
                    $("#resemailto").val("");
                    $("#resemailcc").val("");
                    $("#resemailbcc").val("");
                    $("#ressubject").val("")
                    $("#resnotestext").val("");

                    if (localStorageService.get("RedirectTODO") === "Y") {
                        localStorageService.remove("RedirectTODO");
                        window.location.href = returnFullUrl("Matter/Matter/MatterInfo/" + sessionStorage.getItem("MatterId") + "," + localStorageService.get("FirmId"));
                    }
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                    $("#resemailto").val("");
                    $("#resemailcc").val("");
                    $("#ressubject").val("")
                    $("#resnotestext").val("");
                    $("#resemailbcc").val("");
                }
            });
        }
    };
    //Respond to notes

    //Edit Notes
    $scope.editNotes = function () {
        //Perform validations before Add Notes
        var typ = $("#editNotesTypeComboBox").val();
        if (notesType === "Budget" || notesType === "BudgetByCompany") {
            typ = notesTypeCd;
        }

        sub = $("#editsubject").val();
        note = $("#editnotestext").val();
        emailTo = $("#editemailto").val();
        emailCc = $("#editemailcc").val();
        emailbCc = $("#editemailbcc").val();

        var ReportHeader = $("#EditWindow")[0];
        var mailFrom = $("#EditWindow").find("#editemailfrom")[0];
        var mailTo = $("#EditWindow").find("#editemailto")[0];
        var mailCC = $("#EditWindow").find("#editemailcc")[0];
        var mailBCC = $("#EditWindow").find("#editemailbcc")[0];
        var mailSubject = $("#EditWindow").find("#editsubject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;

        var validator = AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);

        if (validator.validate()) {
            $.ajax({
                url: editMatterNotesAPI,
                data: {
                    iEnvID: profileData.EnvId,
                    noteId: $scope.notesId,
                    typeCode: typ,
                    subject: sub,
                    body: note,
                    lastUpdatedBy: profileData.EmployeeId,
                    privilegeInd: $("#editdontshowlawfirm").is(':checked') ? "Y" : "N",
                    NoteTask: $("#editNotesTaskTypeComboBox").data("kendoComboBox") == null ? 'Note' : $("#editNotesTaskTypeComboBox").data("kendoComboBox").value() || 'Note',
                    Priority: $("#editNotesPriorityComboBox").data("kendoComboBox") == null ? 'Low' : $("#editNotesPriorityComboBox").data("kendoComboBox").value() || 'Low',
                    EmailTo: emailTo,
                    EmailCC: emailCc,
                    EmailBCC: emailbCc
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //Clear controls and go back to GridView and refresh the grid.
                    $scope.sendEmail("edit");
                    $("#editemailto").val("");
                    $("#editemailcc").val("");
                    $("#editemailbcc").val("");
                    $("#editsubject").val("");
                    $("#editnotestext").val("");
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                    $("#editemailto").val("");
                    $("#editemailcc").val("");
                    $("#editemailbcc").val("");
                    $("#editsubject").val("");
                    $("#editnotestext").val("");
                }
            });
        }
    };
    //Edit Notes

    angular.element(document).ready(function () {
        
        // LSS-6863 Exception Notes Improvement - GAIC
        $("#NotesTypeComboBox").change(function () {
            if (($("#NotesTypeComboBox").val() === "FEX" || $("#NotesTypeComboBox").val() === "MAT") && $scope.ParentCompanyName === "GAIC") {
                $("#dontshowlawfirm").prop("checked", true);
                $("#dontshowlawfirm").prop("disabled", true);
            } else {
                $("#dontshowlawfirm").prop("disabled", false);
            }
        });

        var notesId = localStorageService.get("NotesId");
        if (notesId) {
            notesId = parseInt(notesId);

            $.ajax({
                url: getSelectedNoteAPI,
                data: { iEnvID: profileData.EnvId, notesId: parseInt(notesId), openedBy: profileData.EmployeeId, },
                dataType: "json",
                //async: false,
                success: function (result) {
                    $scope.shownotesgrid = false;
                    $scope.showaddnotes = false;
                    $scope.showrespondnotes = true;
                    /* if(profileData.CompanyTypeCode === "D")*/
                    if (systemParentCoOptions[0].EnableAutomaticBCCMatterNotes == "Y")
                        $('#resemailbcc').val(profileData.UserEmail);
                    $scope.showeditnotes = false;
                    $scope.showAuthor = true;
                    $scope.enablerespondbtn = false;
                    $('#respondNotesBtn').css('opacity', '1');
                    $scope.enableeditbtn = false;
                    if (localStorageService.get("userProfileData").CompanyTypeCode === "D" && localStorageService.get("userProfileData").UserGroupCode === "ADMINISTRATOR") {
                        $('#btnDelNote').css('opacity', '1');
                        $scope.enableDelBtn = false;
                    }
                    $('#editNotesBtn').css('opacity', '1');
                    $("#ressubject").val('Re: ' + result[0].Subject);
                    $("#resnotestext").val(result[0].Body);
                    $scope.notesId = result[0].NoteId;

                    $("#resNotesPriorityComboBox").data("kendoComboBox").value(result[0].NotesPriority);
                    $("#resNotesTypeComboBox").data("kendoComboBox").value(result[0].NotesRefTypeCode);

                    $("#authorDate").text(kendo.toString(kendo.parseDate(result[0].NotesDate, "MM/dd/yyyy h:mm:ss tt"), 'MM/dd/yyyy h:mm:ss tt'));
                    $("#authorName").text(result[0].Author);

                    setTimeout(function () {
                        var comboBox = $("#resNotesTypeComboBox").data("kendoComboBox");
                        if (typeof comboBox !== 'undefined') {
                            comboBox.select(function (dataItem) {
                                return dataItem.Code === result[0].NotesRefTypeCode;
                            })
                        }
                    }, 1000);

                },
                error: function (result) {
                }
            });
        }
    });


    $scope.CancelClick = function () {
        var addNotesDialog = $('#dialog');
        if (addNotesDialog !== undefined && (addNotesDialog.data("kendoWindow") !== null && addNotesDialog.data("kendoWindow") !== undefined)) // if Add notes loaded in kendo window directly from main page (eg. from matter information page)
            addNotesDialog.data("kendoWindow").close();
        else if (window !== null & window.parent !== null && window.parent.$('#addNotesDialog').data("kendoWindow") !== null) // if Add notes loaded in kendo window through any slide panel (eg. Reports, SettlementStatus, etc..)
            window.parent.$('#addNotesDialog').data("kendoWindow").close();
        else if (window !== null & window.parent !== null && window.parent.$('#NotesWindow').data("kendoWindow") !== null) // if Notes screen loaded in kendo window through slide panel (from Budget & BudgetByCompany pages)
            window.parent.$('#NotesWindow').data("kendoWindow").close();
        else
            $(".vwpanel").find(".vwpanel-close").trigger("click"); // if Add notes loaded in slide panel (eg. from Matter information page -> Add Notes icon)
    }


    function AddEditRespondNotesValidator(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject) {

        var FromEmailVal = commonLssService.getEmailFromAddress(mailFrom.val);
        var validator = $(ReportHeader).kendoValidator({
            rules: {
                FromEmailRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=" + $(mailFrom)[0].id + "]")) {
                        if (typeof FromEmailVal == null || FromEmailVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                FromEmailValidRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=" + $(mailFrom)[0].id + "]")) {
                        if (FromEmailVal != "" && !commonLssService.isValidEmailAddress(FromEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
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
                BcCMailValidRule: function (input) {
                    var isValid = true;
                    var BcCMailVal = $(mailBCC).val();
                    if (input.is("[id=" + $(mailBCC)[0].id + "]")) {
                        if (BcCMailVal != "" && !commonLssService.isValidEmailAddress(BcCMailVal))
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
                FromEmailRule: CommonLabels.lblFromEmail,//"From Email Address is required.",
                FromEmailValidRule: CommonLabels.lblFromEmailValid,//"From Email Address is not valid.",
                ToEmailValidRule: CommonLabels.lblToEmailValid,//"To Email Address is not valid.",
                SubjectRule: CommonLabels.lblSubject,//"Subject is required.",
                CcEmailValidRule: CommonLabels.lblCcEmailValid,//"CC Email Address is not valid.",
                BcCMailValidRule: CommonLabels.lblBcCMailValid//"BCC Email Address is not valid.",
            }
        }).data("kendoValidator");
        return validator;
    }
}]); //End of Notes controller
