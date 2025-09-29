var SelectedLineItem = '';
var IsEditTrackCodeClicked = "N";
lssMvcApp.controllerProvider.register("PanelLineItemsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$route', '$templateCache', '$uibModal', '$filter', '$location', 'ngClipboard', function ($scope, $controller, $http, $compile, commonLssService, $route, $templateCache, $uibModal, $filter, $location, ngClipboard) {
    updateTokens();
    commonLssService.setTitle("Panel Line Items");
    $scope.$on("$locationChangeStart", function (event) {

        if (typeof ($scope.frmInvoicePhasesLineItems) != 'undefined')
            confirmLeavePage(event, $scope.frmInvoicePhasesLineItems.$dirty, commonLssService.getTarget())

        sessionStorage.removeItem("invoiceLISortingSetAsDefault");
        sessionStorage.removeItem("invoiceLISortListOld");
        sessionStorage.removeItem("SortingItemArray");

        localStorageService.add("invoiceLISortList", '');
        localStorageService.add("invoiceLISortListForTextArea", '');
    });
    localStorageService.add("ReconsiderationLetterEmailWithNotes", false)
    localStorageService.remove('rowIndex');
    localStorageService.remove('cellIndex');
    localStorageService.remove("exportingPdf");
    localStorageService.remove('QAReviewEmployeeId');
    sessionStorage.removeItem("LineItemFilterAreaValues");
    $scope.currentPageVal = 1;
    $scope.UsedCodes = null;
    $scope.StopTabbing = false;
    $scope.InvalidReconAmount = false;
    $scope.isVisibleComp = false;
    var AppliedCompCodeAry = [];
    var LineItemCompCodeAry = [];
    var AppliedTrkCodeAry = [];
    var LineItemTrkCodeAry = [];
    var lstSegInvIds = [];
    var LoadFRLineItems = false;
    var xFinializedMileStones = "#FIN#IRE#RCO#";
    $scope.compcodeDatasource = null;
    $scope.trackcodeDatasource = null;
    $scope.copyCompCodeValue = null;
    $scope.copyTrackCodeValue = null;
    $scope.DisableFinalUnit = true;
    $scope.DisableFinalRate = true;
    $scope.isCompCodeGridFiltering = false;
    $scope.FromDetailExpand = false;
    $scope.GoToPageAndSelectRow = false;
    $scope.SameFirstRowsFirstTime = false;
    $scope.SameLastRowsFirstTime = false;
    $scope.SkipSortChange = false;
    $scopeIsFirstTimeLoad = true;
    $scope.PagevalModified = false;
    $scope.HideSubTotals = false;
    $scope.txtFilter = "None";
    $scope.panelId = "";
    //var SelectedLineItem;
    var SelectedLineItemNotice;
    var expandMatterInfo = false;
    var colObj;
    var invid = null;
    var lit = null;
    var CurrentMilestone;
    var CompDataSource;
    var TackCodeDataSource;
    var critXML = '';
    var DollarSymbol = '';
    var ExceptionNotesImage = '';
    localStorageService.add("InvsForCompletion", null);
    localStorageService.add("InvoicelstForQAReview", null);
    localStorageService.add("InvoiceSummaryFirstTimeLoad", "Y");
    localStorageService.add("InvoiceDocuments", '');
    //$scope.InvLabels = GetScreenLocalizationLabels("InvoicePhaseHome", true);
    //$scope.Labels = GetScreenLocalizationLabels("InvoicePanelLineItems");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.Labels.lblLnItmOpenEditViewOnly = "Pending -- View Only";
    $scope.selectedinvoiceswithMatter = localStorageService.get("selectedinvoiceswithMatter");
    sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify($scope.selectedinvoiceswithMatter));
    var matterId = '0';
    var matterName = '';
    var claimID = '';
    $scope.arrmatterid = [];
    $scope.arrmatterName = [];
    $scope.arrclaimID = [];
    $scope.arrclaimRep = [];
    $scope.arrlawfirm = [];
    $scope.arrinvoiceid = [];
    $scope.PanelLineItemDataExchngInd = false;
    $scope.EnterKey = false;
    var budgetbyComapnyExceeded = false;
    var collapsedGroups = 0;
    var regularLines = [];
    var changePageByKey = false;
    var sPhaseCd = "Analysis";

    var arr = $location.search();
    localStorageService.add("InvoiceFromToDo", "N")
    if (Object.keys(arr).length > 0 && arr.fromTodo == 'Y') {
        localStorageService.add("InvoiceFromToDo", "Y");
        $scope.selectedinvoiceswithMatter = [];

        $scope.selectedinvoiceswithMatter.push({
            Invoiceid: arr.InvoiceId, MatterID: arr.MatterId, MatterName: decodeURIComponent(arr.MatterName), ClaimNo: arr.ClaimNumber
        });

        localStorageService.add("selectedinvoiceswithMatter", $scope.selectedinvoiceswithMatter);
        sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify($scope.selectedinvoiceswithMatter));
        localStorageService.add("selectedinvoices", arr.InvoiceId);
        localStorageService.add("SelectedMatterId", arr.MatterId)
        localStorageService.add("invPhaseCode", arr.PhaseCd);

        if (arr.PhaseCd == "ANA")
            sPhaseCd = "Analysis";
        else if (arr.PhaseCd == "RVW")
            sPhaseCd = "QA Review";
        else if (arr.PhaseCd == "RES")
            sPhaseCd = "Resolution";
        else if (arr.PhaseCd == "FIN")
            sPhaseCd = "Finalization";
        else if (arr.PhaseCd == "IRE")
            sPhaseCd = "Reconsideration";

        localStorageService.add("invPhaseName", sPhaseCd);
        localStorageService.add("milestone", arr.InvMilestone);
    }


    if ($scope.selectedinvoiceswithMatter.length > 0) {
        for (var i = 0; i < $scope.selectedinvoiceswithMatter.length; i++) {
            if (!($scope.arrmatterid.includes($scope.selectedinvoiceswithMatter[i].MatterID)))
                $scope.arrmatterid.push($scope.selectedinvoiceswithMatter[i].MatterID);
            if (!($scope.arrmatterName.includes($scope.selectedinvoiceswithMatter[i].MatterName)))
                $scope.arrmatterName.push($scope.selectedinvoiceswithMatter[i].MatterName);
            if (!($scope.arrclaimID.includes($scope.selectedinvoiceswithMatter[i].ClaimNo)))
                $scope.arrclaimID.push($scope.selectedinvoiceswithMatter[i].ClaimNo);
            if (!($scope.arrclaimRep.includes($scope.selectedinvoiceswithMatter[i].ClaimRep)))
                $scope.arrclaimRep.push($scope.selectedinvoiceswithMatter[i].ClaimRep);
            if (!($scope.arrinvoiceid.includes($scope.selectedinvoiceswithMatter[i].Invoiceid)))
                $scope.arrinvoiceid.push($scope.selectedinvoiceswithMatter[i].Invoiceid);
            if (!($scope.arrlawfirm.includes($scope.selectedinvoiceswithMatter[i].firmName)))
                $scope.arrlawfirm.push($scope.selectedinvoiceswithMatter[i].firmName);

            localStorageService.add("SelectedMatterId", $scope.selectedinvoiceswithMatter[i].MatterID)
        }
    }
    localStorageService.add("InvoiceMatterIds", $scope.arrmatterid);
    $scope.invoiceIdHeader = $scope.invoiceIds = localStorageService.get("selectedinvoices");
    $scope.showTitleMatterInfo = false;
    $scope.invoiceIds = localStorageService.get("selectedinvoices");
    $scope.initialInvoiceIds = localStorageService.get("selectedinvoices");
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    $scope.PhaseName = localStorageService.get("invPhaseName");
    if ($scope.PhaseCode !== "ANA" && $scope.PhaseCode !== "IRE") {
        $scope.showReset = true;
    }

    $scope.expandedRow = null;
    $scope.showError = false;
    $scope.selectedcompcode = null;
    $scope.selectedcompcodes = null;
    $scope.selectedcomptypecodes = null;
    $scope.ShowComplianceErrorMsg = false;
    $scope.ShowDuplicateErrorMsg = false;
    $scope.ComplianceCodeValue = null;
    $scope.DuplicateCodeValue = null;
    $scope.IsInvalidTrackCode = false;
    $scope.ReconsiderationAppeal = "None";

    var groupIndex = 0;
    var groupLabels = [];
    var groupFields = [];
    var groupLevels = {};

    $scope.ParentCompanyName = "";
    $scope.ShowBoldFont = false;

    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        }
    });

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.ShowBoldFont = systemParentCoOptions[0].BoldFontCC === "Y";
    $scope.ExpandFilterInd = systemParentCoOptions[0].ExpandFilterSearchInd;
    $scope.CommentEditInd = systemParentCoOptions[0].COMMENTEDITIND.toUpperCase();
    $scope.isReconTCAllowed = systemParentCoOptions[0].AllowTCReconPhase.toUpperCase();
    $scope.isDMDocsAllowed = systemParentCoOptions[0].AllowDMDocsViewFromInvoices.toUpperCase();
    $scope.isBudgetAllowed = systemParentCoOptions[0].AllowBudgetViewFromInvoices.toUpperCase();
    localStorageService.add("isReconTCAllowed", $scope.isReconTCAllowed);

    $scope.GetMatterLevelComplianceData = function () {
        $.ajax({
            url: getMatterLevelComplianceData,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iInvoiceId: $scope.invoiceIds
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.UsedCodes = result.split('$');
            }
        });
    };

    $scope.GetMatterLevelComplianceData();

    //TODO: Get count of appeal documents
    if ($scope.PhaseCode === "IRE") {
        $.ajax({
            url: getAppealInvoiceDocumentsAPI,
            type: 'POST',
            contentType: "application/json",
            data: JSON.stringify({
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iInvoiceId: $scope.invoiceIds,
            }),
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.AppealDocsCount = result.length;
            }
        });
    }

    $.ajax({
        url: getInvoiceExpenseReceiptsAPI,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iInvoiceId: $scope.invoiceIds,
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            var invoiceDocs = 0;

            if (result.length > 0) {
                for (var i = 0; i < result.length; i++) {
                    if (result[i].DocmanName != "") {
                        invoiceDocs = result.length;
                        break;
                    }
                }
            }

            $scope.InvoiceDocs = invoiceDocs;
        }
    });

    $scope.TotalInvReductionThreshold = systemParentCoOptions[0].TotalInvReductionThreshold;

    if ($scope.PhaseCode == "RVW") {
        $.ajax({
            url: GetFRCombinationAPI,
            data: {
                invoiceList: $scope.invoiceIds
            },
            dataType: "json",
            async: true,
            success: function (result) {
                localStorageService.add("GetFRCombination", result);
            }
        });
    }

    //Panel Line Item Configurations
    $.ajax({
        url: getPanelLineItemConfigAPI,
        type: 'POST',
        contentType: "application/json",
        data: JSON.stringify({
            EnvId: localStorageService.get("userProfileData").EnvId,
            EmployeeId: localStorageService.get("userProfileData").EmployeeId,
            Component: $scope.PhaseCode
        }),
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.PanelLineItemConfigs = result;

            if (sessionStorage.getItem("invoiceLIHideSubTotals") != undefined && sessionStorage.getItem("invoiceLIHideSubTotals") != null) {
                $scope.HideSubTotals = (sessionStorage.getItem("invoiceLIHideSubTotals") == "true");
            } else {
                $scope.HideSubTotals = ($scope.PanelLineItemConfigs.HideTotals === "Y");
            }
        }
    });

    $.ajax({
        url: getPanelLineItemDataExchangeInd,
        type: 'POST',
        contentType: "application/json",
        data: JSON.stringify({
            EnvId: localStorageService.get("userProfileData").EnvId,
            invoiceId: $scope.invoiceIds
        }),
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.PanelLineItemDataExchngInd = result;
        }
    });

    if ($scope.PanelLineItemConfigs.DisplayDollarSigns === "Y")
        DollarSymbol = "$";
    else
        DollarSymbol = "";

    if ($scope.PanelLineItemConfigs.ExceptionNoteEyeCatcher === "Y") {
        CheckForExceptionNotes();
        if ($scope.ShowExceptionNotesCatcher) {
            ExceptionNotesImage = "Content/images/appicons/ExceptionNotesMenuButtonHasNotes.gif";
            setTimeout(function () {
                $('#ExceptionNotes [data-toggle="tooltip"]').tooltip('show');
            });
        }
        else
            ExceptionNotesImage = "Content/images/appicons/notes.png";
    }
    else
        ExceptionNotesImage = "Content/images/appicons/notes.png";

    if ($scope.PanelLineItemConfigs.ExceptionNoteOpen === "Y") {
        setTimeout(function () {
            $('[data-toggle="tooltip"]').tooltip('hide');
            $scope.getCurrentPanelId("ExceptionNotes", $scope.Labels.ExceptionNts);
        });
    }

    $scope.CheckForPendingLock = function (data) {
        var checkedOutBy = data.CheckedOutBy;
        var _employeeId = localStorageService.get("userProfileData").EmployeeId;
        var milestone = data.CurrentMileStone;
        if (isThisInvoiceBeingWorked(data.InvoiceId) == true)
            return (false);
        if (isThisAFinalizedMilestone(milestone) == true)
            return (false);
        if ((checkedOutBy != "0") && (_employeeId != checkedOutBy))
            return (true);
        if (((checkedOutBy == "0") || (_employeeId == checkedOutBy)) && (milestone != "BEG"))
            return (true);
        return (false);
    }

    function isThisInvoiceBeingWorked(xInvoiceId) {
        var arr = $scope.selectedinvoiceswithMatter.filter(x => x.Invoiceid == xInvoiceId);
        return (arr.length > 0);
    }

    function isThisAFinalizedMilestone(aMileStone) { return ((new RegExp(aMileStone)).test(xFinializedMileStones)); }

    $scope.expandMatterInfo = function () {
        if (!expandMatterInfo) {
            $('#headerSection').css("height", "auto");
            $("#headerExpandButton").text('Show Less');
            expandMatterInfo = true;
        } else {
            $('#headerSection').css("height", "30px");
            $("#headerExpandButton").text("Show More");
            expandMatterInfo = false;
        }
    }

    $scope.HandleGlobalExclusion = function (Action, InvoiceId, LiSeq, BlockSeq) {
        var LineItemId = InvoiceId + "." + LiSeq + "." + BlockSeq;

        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        var selectedGridCell = grid.current().index();
        var rowInd = $(grid.current().closest('tr')[0])[0].rowIndex;
        var dataItem = grid.dataItem($(grid.current().closest('tr')[0])[0]);
        SelectedLineItem = dataItem;

        if (selectedGridCell !== 10 && selectedGridCell !== 13 && selectedGridCell !== 23 && selectedGridCell !== 17 && selectedGridCell !== 14 && selectedGridCell !== 18) {
            if ($scope.PhaseCode == 'IRE') { selectedGridCell = 14; } else { selectedGridCell = 10; }
        }

        //localStorageService.add("cellIndex", selectedGridCell);
        //localStorageService.add("rowIndex", rowInd);

        if (dataItem.ReviewedInd !== "undefined" && dataItem.ReviewedInd === "N") {
            RedrawGridRowForReview(dataItem);
            $.ajax({
                url: updateLineItemReviewInd,
                data: {
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    invoiceId: InvoiceId,
                    liSeq: LiSeq,
                    blockSeq: BlockSeq
                },
                dataType: "json",
                async: true,
                success: function (result) {
                }
            });
        }


        $.ajax({
            url: saveGlobalExcludeLineItemsAPI,
            data: {
                LineitemId: LineItemId,
                Component: $scope.PhaseCode,
                Action: Action,
                InvoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.pLoad = "Y";
                $scope.GetOneLineItemAPI();
                //$scope.RefreshGrid();

            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
    }

    function CheckForExceptionNotes() {
        $.ajax({
            url: checkExceptionNotesStatusAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceIds: $scope.invoiceIds
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.ShowExceptionNotesCatcher = result;
            }
        });
    }

    //$("#invoiceFrom").keypress(function (evt) {
    //    var keycode = evt.charCode || evt.keyCode;
    //    if (keycode == 9) { //allow Tab through
    //        return true;
    //    } else {
    //        return false;
    //    }
    //});


    //$("#invoiceTo").keypress(function (evt) {
    //    var keycode = evt.charCode || evt.keyCode;
    //    if (keycode == 9) { //allow Tab through
    //        return true;
    //    } else {
    //        return false;
    //    }
    //});

    $(window).bind('scroll', function () {
        var winWidth = 20;
        if ($(window).width() <= 979) {
            winWidth = 100;
        }
        if ($(window).scrollTop() > winWidth) {
            $('#menuBarPanelMob').addClass('fixed');
            $('#menuBarPanelDesktop').addClass('fixed');
            $('#pageTitle').addClass('fixedTitle');
        } else {
            $('#menuBarPanelMob').removeClass('fixed');
            $('#menuBarPanelDesktop').removeClass('fixed');
            $('#pageTitle').removeClass('fixedTitle');
        }
    });



    $scope.GetGridColumnName = function (field) {
        switch (field) {
            case "line_item_type_cd":
                return 'LINEITEMTYPE';
            case "task_performed_dt":
                return 'DATE';
            case "timekeeper_initials":
                return 'TKI';
            case "compliance_cd":
                return 'CC';
            case "reduction_type_cd":
                return 'RTYPE';
            case "invoice_id":
                return 'INVID';
            case "matter_id":
                return 'MATID';
            default:
                return field;
        }
    };

    $scope.onInvoiceSortClose = function () {
        if (JSON.parse(localStorageService.get("invoiceLISortList")) != "") {
            $scope.SortList = JSON.parse(localStorageService.get("invoiceLISortList"));
        }
        $scope.searchLISelectedValues.sortOrder = $scope.SortList;

        if (localStorageService.get("invoiceLISortListForTextArea") != null)
            $scope.txtSortitem = localStorageService.get("invoiceLISortListForTextArea");
        else
            $scope.txtSortitem = $scope.oldtextvalue;


        if (sessionStorage.getItem("invoiceLISortingSetAsDefault") != undefined && sessionStorage.getItem("invoiceLISortingSetAsDefault") != null) {
            isDefaultSorting = sessionStorage.getItem("invoiceLISortingSetAsDefault");
            if (isDefaultSorting == "true") {
                $scope.valSortDb = $scope.txtSortitem;
                sessionStorage.setItem("invoiceLISortListOld", JSON.stringify($scope.searchLISelectedValues.sortOrder));
                $scope.LineItemsFiltersSave();
            }
        }
    }

    $scope.LineItemsFiltersSave = function () {
        var lstLineItemTypes = "";
        var lstTimekeepers = "";
        var lstComplianceCodes = "";
        var lstReductionTypes = "";
        var lstTrackCodes = "";
        var lstUTBMSTask = "";
        var lstUTBMSActivities = "";
        var invFromDate = "";
        var invToDate = "";
        var filterNarrTypeVal = "";
        var dataItemValue = "";
        var matterLevelVal = "";
        var caseLevelVal = "";
        var isDefaultSorting = "false";
        var defaultSortingVal = "DATE~ASC";
        var groupByVal = "";

        if ($('#invoiceFrom')[0].value != '') {
            invFromDate = kendo.toString($('#invoiceFrom')[0].value, "MM/dd/yyyy");
        }
        if ($('#invoiceTo')[0].value != '') {
            invToDate = kendo.toString($('#invoiceTo')[0].value, "MM/dd/yyyy");
        }
        if (typeof $scope.filterNarrType === "undefined")
            filterNarrTypeVal = "";
        else {
            filterNarrTypeVal = $scope.filterNarrType;
            dataItemValue = $("#txtDataitem").val();
        }

        matterLevelVal = $("#chkMatterLevel").is(':checked') ? "Y" : "";
        caseLevelVal = $("#chkCaseLevel").is(':checked') ? "Y" : "";

        if (typeof $scope.searchLISelectedValues !== 'undefined') {
            if (typeof $scope.searchLISelectedValues.LineItemTypes !== 'undefined') {
                lstLineItemTypes = String($scope.searchLISelectedValues.LineItemTypes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.Timekeepers !== 'undefined') {
                lstTimekeepers = String($scope.searchLISelectedValues.Timekeepers).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.ComplianceCodes !== 'undefined') {
                lstComplianceCodes = String($scope.searchLISelectedValues.ComplianceCodes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.ReductionTypes !== 'undefined') {
                lstReductionTypes = String($scope.searchLISelectedValues.ReductionTypes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.TrackCodes !== 'undefined') {
                lstTrackCodes = String($scope.searchLISelectedValues.TrackCodes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.UtbmsTasks !== 'undefined') {
                lstUTBMSTask = String($scope.searchLISelectedValues.UtbmsTasks).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.UtbmsActivities !== 'undefined') {
                lstUTBMSActivities = String($scope.searchLISelectedValues.UtbmsActivities).replace("[", "").replace("]", "");
            }
        }
        if (typeof $scope.searchLISelectedValues.groupBy !== 'undefined') {
            groupByVal = String($scope.searchLISelectedValues.groupBy);
        }

        if (sessionStorage.getItem("invoiceLISortingSetAsDefault") != undefined && sessionStorage.getItem("invoiceLISortingSetAsDefault") != null) {
            isDefaultSorting = sessionStorage.getItem("invoiceLISortingSetAsDefault");
            if (isDefaultSorting == "true" && $scope.searchLISelectedValues.sortOrder != "") {
                defaultSortingVal = $scope.searchLISelectedValues.sortOrder;
            }
            else {
                defaultSortingVal = JSON.parse(sessionStorage.getItem("invoiceLISortListOld"));
                if (defaultSortingVal == "") {
                    defaultSortingVal = "DATE~ASC";
                }
            }
        }
        else {
            defaultSortingVal = JSON.parse(sessionStorage.getItem("invoiceLISortListOld"));
            if (defaultSortingVal == "") {
                defaultSortingVal = "DATE~ASC";
            }
        }

        $.ajax({
            url: InsertLineItemFilterSortValuesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phaseCd: localStorageService.get("invPhaseCode"),
                lineItemTypes: lstLineItemTypes,
                timekeepers: lstTimekeepers,
                compCodes: lstComplianceCodes,
                reductionTypes: lstReductionTypes,
                trackCodes: lstTrackCodes,
                utbmstasks: lstUTBMSTask,
                utbmsActivities: lstUTBMSActivities,
                matterLevel: matterLevelVal,
                caseLevel: caseLevelVal,
                narrative: dataItemValue.replace("&", "&amp;"),
                narrativeType: filterNarrTypeVal,
                dateFrom: invFromDate,
                dateTo: invToDate,
                sorting: defaultSortingVal,
                groupBy: groupByVal
            },
            async: true,
        });
    };


    $scope.MakePositive = function (num) {
        return Math.abs(num);
    }

    $scope.FilterSearchSelectedValues = function () {
        $.ajax({
            url: getLineItemListFilterSearchAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phaseCd: $scope.PhaseCode
            },
            cache: false,
            async: false,
            success: function (result) {

                $scope.searchLISelectedValues = {};
                $scope.searchLISelectedValues.LineItemTypes = [];
                $scope.searchLISelectedValues.Timekeepers = [];
                $scope.searchLISelectedValues.ComplianceCodes = [];
                $scope.searchLISelectedValues.ReductionTypes = [];
                $scope.searchLISelectedValues.TrackCodes = [];
                $scope.searchLISelectedValues.UtbmsTasks = [];
                $scope.searchLISelectedValues.UtbmsActivities = [];
                $scope.searchLISelectedValues.MatterLevel = "";
                $scope.searchLISelectedValues.CaseLevel = "";
                $scope.searchLISelectedValues.sortOrder = "";
                $scope.filterNarrType = "ALL";
                var objLineItemFilterAreaValues = JSON.parse(sessionStorage.getItem("LineItemFilterAreaValues"));
                if (objLineItemFilterAreaValues != undefined && objLineItemFilterAreaValues != null) {
                    objLineItemFilterAreaValues = objLineItemFilterAreaValues.Values[0];
                    //console.log(objLineItemFilterAreaValues);               

                    $scope.searchLISelectedValues.LineItemTypes = parseJSONVal(objLineItemFilterAreaValues.LineItemTypes);
                    $scope.searchLISelectedValues.Timekeepers = parseJSONVal(objLineItemFilterAreaValues.Timekeepers);
                    $scope.searchLISelectedValues.ComplianceCodes = parseJSONVal(objLineItemFilterAreaValues.ComplianceCodes);
                    $scope.searchLISelectedValues.ReductionTypes = parseJSONVal(objLineItemFilterAreaValues.ReductionTypes);
                    $scope.searchLISelectedValues.TrackCodes = parseJSONVal(objLineItemFilterAreaValues.TrackCodes);
                    $scope.searchLISelectedValues.UtbmsTasks = parseJSONVal(objLineItemFilterAreaValues.UtbmsTasks);
                    $scope.searchLISelectedValues.UtbmsActivities = parseJSONVal(objLineItemFilterAreaValues.UtbmsActivities);

                    $scope.searchLISelectedValues.MatterLevel = parseJSONVal(objLineItemFilterAreaValues.MatterLevel);
                    $scope.searchLISelectedValues.CaseLevel = parseJSONVal(objLineItemFilterAreaValues.CaseLevel);
                    $scope.searchLISelectedValues.Narrative = objLineItemFilterAreaValues.Narrative;
                    $scope.filterNarrType = objLineItemFilterAreaValues.Narrative;
                    $("#txtDataitem")[0].value = objLineItemFilterAreaValues.NarrativeDataItem;
                    if ($scope.searchLISelectedValues.MatterLevel == 'Y') {
                        //$('#chkMatterLevel').get(0).checked = true;
                        $scope.MatterLevel = true;
                    }
                    if ($scope.searchLISelectedValues.CaseLevel == 'Y') {
                        //$('#chkCaseLevel').get(0).checked = true;
                        $scope.CaseLevel = true;
                    }

                    //$scope.filterNarrType = $scope.searchLISelectedValues.Narrative.Type;
                    //$("#txtDataitem")[0].value = $scope.searchLISelectedValues.Narrative.Value;

                    $('#invoiceFrom')[0].value = kendo.toString(objLineItemFilterAreaValues.StartDate, "MM/dd/yyyy");
                    $('#invoiceTo')[0].value = kendo.toString(objLineItemFilterAreaValues.ToDate, "MM/dd/yyyy");
                }

                $scope.searchLISelectedValues.groupBy = parseJSONStr(result.groupBy);

                var data = result.Sortings;
                if (data.length == 0) {
                    var obj = { "InvoiceLIKey": "task_performed_dt", "SortOrder": "ASC", "Sequence": "1", "InvoiceLIText": "Date" };
                    data.push(obj);
                }
                var sequence = 0;
                var jsonString = '';
                var textAreaString = '';
                var xmlString = '<sort-order>';

                for (var i = 0; i < data.length; i++) {
                    if (data[i].Sequence > 0) {
                        sequence++;
                        if (jsonString == '')
                            jsonString = $scope.GetGridColumnName(data[i].InvoiceLIKey) + '~' + data[i].SortOrder;
                        else
                            jsonString += ',' + $scope.GetGridColumnName(data[i].InvoiceLIKey) + '~' + data[i].SortOrder;

                        textAreaString += data[i].InvoiceLIText + ": " + data[i].SortOrder + ",";
                        xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceLIKey + '">' + data[i].InvoiceLIText + '</field>';
                    }
                }
                xmlString = xmlString + '</sort-order>';

                if ((localStorageService.get("invoiceLISortList") || '') == '')
                    localStorageService.add("invoiceLISortList", JSON.stringify(jsonString));
                $scope.valSortDb = textAreaString;

                if ((localStorageService.get("invoiceLISortListForTextArea") || '') == '')
                    localStorageService.add("invoiceLISortListForTextArea", textAreaString);
                $scope.SortList = JSON.parse(localStorageService.get("invoiceLISortList"));
                $scope.searchLISelectedValues.sortOrder = $scope.SortList;

                sessionStorage.setItem("invoiceLISortListOld", JSON.stringify(jsonString));
                $scope.onInvoiceSortClose();
            }
        });
    }

    $scope.FilterSearchSelectedValues();

    $scope.FilterSearchActualValues = function () {
        var level = "";
        if ($scope.MatterLevel) {
            level = "Matter";
        }
        if ($scope.CaseLevel) {
            level = "Case";
        }
        $.ajax({
            url: getLineItemListFilterDetailsAPI,
            data: {
                envId: profileData.EnvId,
                invoiceIds: $scope.invoiceIds,
                level: level
            },
            dataType: "json",
            async: true,
            success: function (result) {
                selectLoad(result);
            }
        });
    };

    $scope.FilterSearchActualValues();

    function parseJSONVal(objList) {
        if (objList !== null) {
            var jsonStr = objList;
            return jsonStr;
        }
        else {
            return [];
        }
    }

    $scope.InvoiceMenuGroups =
        [
            {
                groupId: 1,
                groupText: "Actions",
                groupImage: 'mdi mdi-movie',
                flag: true,
                MenuItems: [
                    {
                        HtmlName: 'CompleteInvoice',
                        ToolTip: $scope.Labels.Complete,
                        linkTitle: '',
                        altKey: ALT_O,
                        className: 'menubar-btn-small',
                        imgurl: 'mdi mdi-clipboard-check',
                        flag: true
                    },
                    {
                        HtmlName: 'CancelRCOInvoice',
                        ToolTip: $scope.Labels.CancelRCO,
                        linkTitle: '',
                        className: 'menubar-btn-small',
                        imgurl: 'mdi mdicolor1 mdi-prescription',
                        flag: true
                    },
                    {
                        HtmlName: 'InvoiceSelection',
                        ToolTip: $scope.Labels.QAReview,
                        altKey: ALT_Q,
                        className: 'menubar-btn-small',
                        imgurl: 'mdi mdi-file-document-box',
                        flag: true,
                        imgurl2: 'mdi mdi-magnify mdi-rotate-45 adjusticon',
                        flagimage2: true
                    },
                    {
                        HtmlName: 'Unlock',
                        ToolTip: $scope.Labels.lblPhaseUnlock,
                        className: 'menubar-btn-small',
                        altKey: ALT_E,
                        imgurl: 'fa fa fa-unlock-alt fa-2x',
                        flag: true,
                    },
                    {
                        HtmlName: 'ExceptionNotes',
                        ToolTip: $scope.Labels.ExceptionNts,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        imgurl: 'mdi mdi-alert-decagram',
                        flag: true,
                        altKey: ALT_X,
                        expImg: 'Content/images/appicons/ExceptionNotesMenuButtonHasNotes.gif',
                        TooltipEx: $scope.Labels.ExceptionNotesPresent,
                    },
                    {
                        HtmlName: 'OriginalInvoice',
                        ToolTip: $scope.Labels.OriginalInvoice,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        altKey: ALT_V,
                        imgurl: 'mdi mdi-file-send',
                        flag: true,
                    },
                    {
                        HtmlName: 'ExpenseReserve',
                        ToolTip: $scope.PanelLineItemDataExchngInd ? $scope.Labels.ExpR_ExpenseReserve : $scope.Labels.ExpenseReserveNA,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        altKey: ALT_R,
                        imgurl: 'mdi mdi-cash-multiple',
                        flag: true,
                    },
                    {
                        HtmlName: 'InvoiceDocuments',
                        ToolTip: $scope.Labels.InvoiceDocuments,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        altKey: ALT_W,
                        imgurl: ($scope.InvoiceDocs > 0 ? 'fa fa-book fa-3x redcolorappealdocs' : 'fa fa-book fa-3x'),
                        flag: true,
                    },
                    {
                        HtmlName: 'DocumentManagement',
                        ToolTip: $scope.Labels.DocumentManagement,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        imgurl: 'mdi mdi-file-multiple',
                        flag: true,
                    },
                    {
                        HtmlName: 'AppealDocuments',
                        ToolTip: $scope.Labels.AppealDocuments,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        imgurl: ($scope.AppealDocsCount > 0 ? 'mdi mdi-file-document redcolorappealdocs' : 'mdi mdi-file-document'),
                        flag: true,
                        altKey: ALT_U,
                        imgurl2: 'fa fa-gavel appealdoc ',
                        flagimage2: true,
                    },
                    //LSS-1702
                    {
                        HtmlName: 'BackToPage',
                        ToolTip: $scope.Labels.BackTtl,
                        className: 'menubar-btn-small',
                        linkTitle: 'Back to previous screen',
                        altKey: ALT_B,
                        imgurl: 'mdi mdi-undo-variant',
                        flag: true,
                    },
                    {
                        HtmlName: 'ReturnToLawfirm',
                        ToolTip: $scope.Labels.lblPhaseReturnToLawfirm,
                        className: 'menubar-btn-small',
                        linkTitle: 'Return Invoice To Law Firm',
                        ToolTip: $scope.Labels.lblPhaseReturnToLawfirm,
                        imgurl: 'mdi mdi-file-document mdi-24px',
                        flag: true,
                        altKey: ALT_Z,
                        imgurl2: 'mdi mdi-arrow-left-bold returninvoice',
                        flagimage2: true
                    },
                    {
                        HtmlName: 'GlobalUpdate',
                        ToolTip: $scope.Labels.GlobalUpdate,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        altKey: ALT_G,
                        imgurl: 'mdi mdi-web',
                        flag: true
                    },
                    {
                        HtmlName: 'MatterBudgetDetails',
                        ToolTip: $scope.Labels.MatterBudgetDetails,
                        className: 'menubar-btn-small',
                        linkTitle: '',
                        imgurl: 'fa fa-dollar',
                        flag: true,
                    }
                ]
            },
            {
                groupId: 2,
                groupText: "Reports",
                groupImage: 'mdi mdi-clipboard-text',
                flag: true,
                MenuItems:
                    [
                        {
                            HtmlName: 'PreliminaryReport',
                            ToolTip: $scope.Labels.PreliminaryReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'P',
                            flagtext: true,
                            altKey: ALT_L,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'InvoiceSummaryReport',
                            ToolTip: $scope.Labels.InvoiceSummaryReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'IS',
                            flagtext: true,
                            altKey: ALT_I,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'TrackSummaryReport',
                            ToolTip: $scope.Labels.TrackSummaryReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'TS',
                            flagtext: true,
                            altKey: ALT_T,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'TimekeeperReport',
                            ToolTip: $scope.Labels.TimekeeperReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'TK',
                            flagtext: true,
                            altKey: ALT_K,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'ReconsiderationLetterEmail',
                            ToolTip: $scope.Labels.ReconsiderationLetterEmailWithNotes,
                            className: 'menubar-btn-small',
                            linkTitle: 'Displays the Reconsideration Letter Email With Notes',
                            linkTitle: 'RC',
                            flagtext: true,
                            imgurl: 'fa fa-file-o reporticoncolor1',
                            flag: true,
                            imgurl2: 'fa fa-file reporticoncolor2',
                            flagimage2: true,
                        },
                        {
                            HtmlName: 'ReconsiderationLetterEmail',
                            ToolTip: $scope.Labels.ReconsiderationLetterEmail,
                            className: 'menubar-btn-small',
                            linkTitle: 'RC',
                            flagtext: true,
                            imgurl: 'fa fa-file-o reporticoncolor1',
                            flag: true,
                        },
                        {
                            HtmlName: 'ReconsiderationRecapLetterEmail',
                            ToolTip: $scope.Labels.ReconsiderationRecapLetterEmail,
                            className: 'menubar-btn-small',
                            linkTitle: 'RR',
                            flagtext: true,
                            imgurl: 'fa fa-file-o reporticoncolor1',
                            flag: true,
                        },
                        {
                            HtmlName: 'NotificationLetterReport',
                            ToolTip: $scope.Labels.NotificationLetterReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'NL',
                            flagtext: true,
                            altKey: ALT_C,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'InvoiceRecapReport',
                            ToolTip: $scope.Labels.InvoiceRecapReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'PI',
                            flagtext: true,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'InvoiceHomeRecapReport',
                            ToolTip: $scope.Labels.PrevRecapMatter,
                            className: 'menubar-btn-small',
                            linkTitle: 'PR',
                            flagtext: true,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        },
                        {
                            HtmlName: 'MatterDataSummaryReport',
                            ToolTip: $scope.Labels.MatterDataSummaryReport,
                            className: 'menubar-btn-small',
                            linkTitle: 'MD',
                            flagtext: true,
                            imgurl: 'fa fa-file-o',
                            flag: true,
                        }
                    ]
            },
            {
                groupId: 3,
                groupText: "Configuration",
                groupImage: 'fa fa-cogs',
                flag: true,
                MenuItems:
                    [
                        {
                            HtmlName: 'DisplayConfiguration',
                            ToolTip: $scope.Labels.ConfigDialogT,
                            className: 'menubar-btn-small',
                            linkTitle: '',
                            imgurl: 'fa fa-cogs',
                            flag: true,
                        },
                        {
                            HtmlName: 'UpdateSharePercentage',
                            ToolTip: 'Update Share Percentage',
                            className: 'menubar-btn-small',
                            linkTitle: '',
                            imgurl: 'fa fa-pie-chart',
                            flag: true,
                        },
                        {
                            HtmlName: 'ActiveTKRates',
                            ToolTip: $scope.Labels.lblISTitleHome,
                            className: 'menubar-btn-small',
                            linkTitle: '',
                            imgurl: 'fa fa-user',
                            flag: true,
                        },
                        {
                            HtmlName: 'LineItemsQuickHelp',
                            ToolTip: 'Quick Help',
                            className: 'menubar-btn-small',
                            altKey: ALT_H,
                            imgurl: 'mdicolor mdi mdi-lifebuoy',
                            flag: true,
                        }
                    ]
            }
        ];

    $scope.DeleteRow = function (InvoiceId, LiSeq, Narrative) {
        bootbox.dialog({
            message: $scope.Labels.ConfirmDeleteFlatRate + '</br>' + Narrative,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: CommonLabels.Yes,
                    callback: function () {
                        $.ajax({
                            url: DeletePanelineitemInfoAPI,
                            dataType: "json",
                            type: 'POST',
                            contentType: 'application/json; charset=utf-8',
                            data: JSON.stringify({
                                iEnvId: profileData.EnvId,
                                InvoiceId: InvoiceId,
                                LiSeq: LiSeq
                            }),
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                console.log(result.responseText);
                            }
                        });
                    }
                },
                NO: {
                    label: CommonLabels.No
                }
            }
        });
    }
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    $scope.PhaseName = localStorageService.get("invPhaseName");

    $scope.MatCase = true;

    if ($scope.PhaseCode != "IRE") {
        $scope.InvoiceMenuGroups[1].MenuItems = $scope.InvoiceMenuGroups[1].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'ReconsiderationLetterEmail';
        });
        $scope.InvoiceMenuGroups[1].MenuItems = $scope.InvoiceMenuGroups[1].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'ReconsiderationRecapLetterEmail';
        });
    }


    if ($scope.PhaseCode == "IRE") {
        $scope.InvoiceMenuGroups[1].MenuItems = $scope.InvoiceMenuGroups[1].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'PreliminaryReport';
        });
        //$scope.InvoiceMenuGroups[1].MenuItems = $scope.InvoiceMenuGroups[1].MenuItems.filter(function (obj) {
        //    return obj.HtmlName !== 'InvoiceHomeRecapReport';
        //});
    }
    if ($scope.PhaseCode != "ANA" && $scope.PhaseCode != "RES") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'InvoiceSelection';
        });
    }

    if ($scope.PhaseCode != "IRE") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'AppealDocuments';
        });
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'CancelRCOInvoice';
        });
    }

    if ($scope.isDMDocsAllowed == "N") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'DocumentManagement';
        });
    }

    if ($scope.isBudgetAllowed == "N") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'MatterBudgetDetails';
        });
    }
    // Return to lawfirm button is available for Analysis and QA Review only
    if ($scope.PhaseCode != "ANA" && $scope.PhaseCode != "RVW") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'ReturnToLawfirm';
        });
    }

    // LSS-7588: Return to lawfirm functionality is NOT required for Progressive
    //if ($scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE") {
    //    $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
    //        return obj.HtmlName !== 'ReturnToLawfirm';
    //    });
    //}


    //LSS-7588: Return to lawfirm functionality is NOT required for GAIC
    if ($scope.ParentCompanyName.toUpperCase() === "GAIC") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'ReturnToLawfirm';
        });
    }

    // LSS-6863 - Exception Notes button is NOT available for CLAIM REP
    if (localStorageService.get("userProfileData").UserGroupCode.trim().toUpperCase() === "CLAIM REP") {
        $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
            return obj.HtmlName !== 'ExceptionNotes';
        });
    }

    if (!($scope.PhaseCode == "ANA" || $scope.PhaseCode == "RVW" || $scope.PhaseCode == "RES" || $scope.PhaseCode == "IRE" || $scope.PhaseCode == "NPI" || $scope.PhaseCode == "RVN" || $scope.PhaseCode == "RVC")) {

        if (!$scope.PanelLineItemDataExchngInd) {
            $scope.InvoiceMenuGroups[0].MenuItems = $scope.InvoiceMenuGroups[0].MenuItems.filter(function (obj) {
                return obj.HtmlName !== 'ExpenseReserve';
            });

        }


    }

    $scope.showHelp = function () {
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/LineItemsQuickHelp.htm?POPUP=true";
        commonLssService.showInModalWindow($("#dialogHelp"), $scope.dialogHelp, "Quick Help", _url, "350px", $(window).height() - 150 + "px", null, $scope.TestClose);
        //showInModalWindow(ctrl, sTitle, sUrl, sWidth, sHeight, onActivate, onClose)
    }

    $scope.resetInvoicePhase = function () {
        var invIds = [];
        invIds = $scope.invoiceIds.split(',');
        var lstIds = "";

        if (invIds.length > 0) {
            for (var i = 0; i < invIds.length; i++) {
                if (i === 0) {
                    lstIds = invIds[i];
                }
                else {
                    lstIds = lstIds + "~" + invIds[i]
                }
            }
        }
        // $scope.lstidspopup = lstIds;

        var Params = { "invIds": lstIds };
        commonLssService.setPopupParameters(Params);
        //  $scope.lstidspopup = lstIds;
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesHome/ResetInvoiceToPrevPhase/" + lstIds + "," + $scope.PopupIndicator;
        //showInModalWindow($("#dialogReset"), "Invoice Reset Phase", _url, 250 + "px", 250 + "px", null, $scope.onResetClose);

        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesHome/ResetInvToPrevPhase.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Invoice Reset Phase", _url, 250 + "px", 250 + "px", null, $scope.onResetClose);
    }

    $scope.onResetClose = function () {
        var currentPageTemplate = $route.current.templateUrl;
        $templateCache.remove(currentPageTemplate);
        $route.reload();
        //if ($("#dialog") !== undefined && $("#dialog").data("kendoWindow")) {
        //    var dialog = $("#dialog").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialog'></div>").insertAfter("#dialogInvSummaryReport");
        //}
    }

    $scope.lineItemEdit = false;
    $scope.UnblockShow = false;
    $scope.PageRequired = true;
    $scope.btnUnblockSave = true;
    $scope.UnblockStatus = null;
    var Lineitems;
    $scope.objSq;
    $scope.OUnits;

    //$scope.Labels = GetScreenLocalizationLabels("InvoicePanelLineItems");

    $.ajax({
        url: getSortCriteriaForPanelAsXmlAPI,
        data: {
            component: $scope.PhaseCode
        },
        dataType: "json",
        cache: false,
        success: function (result) {
            $scope.SortCriteriaForPanel = result;
        }
    });

    $scope.PanelLineItemGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Line Item Grid Export', 'PanelLineItemGrid'));

    $scope.LineItemInfoObj = new kendo.data.DataSource({
        schema: {
            model: {
                Action: "Action",
                Rate: "Rate",
                Units: "Units",
                Narrative: "Narrative",
                AuditedRate: "AuditedRate",
                AuditedUnits: "AuditedUnits",
                Id: "Id",
                InvoiceId: "InvoiceId",
                LiSeq: "LiSeq",
                BlockSeq: "BlockSeq",
                ComplianceCodes: "ComplianceCodes",
                TrackCodes: "TrackCodes",
                Finalrate: "Finalrate",
                Finalunits: "Finalunits",
                ReconRate: "ReconRate",
                ReconUnits: "ReconUnits",
            }
        }
    });
    var AuditedAmountTemplate = kendo.template($('#AuditedAmountTemplate').html());


    $scope.GetSearchData = function () {
        var lstLineItemTypes = "";
        var lstTimekeepers = "";
        var lstComplianceCodes = "";
        var lstReductionTypes = "";
        var lstTrackCodes = "";
        var lstUTBMSTask = "";
        var lstUTBMSActivities = "";
        var invFromDate = "";
        var invToDate = "";
        var groupByVal = "";
        var filterNarrTypeVal = "";
        var dataItemValue = "";

        var matterLevelVal = "";
        var caseLevelVal = "";
        var lineItemFilterAreaValues = {
            Values: []
        };
        var objFilterAreaValues = {};
        var isDefaultSorting = "false";
        var defaultSorting = "DATE~ASC";
        var latestSorting = "DATE~ASC";

        if ($('#invoiceFrom')[0].value != '') {
            invFromDate = kendo.toString($('#invoiceFrom')[0].value, "MM/dd/yyyy");
        }
        if ($('#invoiceTo')[0].value != '') {
            invToDate = kendo.toString($('#invoiceTo')[0].value, "MM/dd/yyyy");
        }
        if (typeof $scope.filterNarrType === "undefined")
            filterNarrTypeVal = "";
        else {
            filterNarrTypeVal = $scope.filterNarrType;
            dataItemValue = $("#txtDataitem").val();
        }

        matterLevelVal = $scope.MatterLevel ? "Y" : "";
        caseLevelVal = $scope.CaseLevel ? "Y" : "";

        if (typeof $scope.searchLISelectedValues !== 'undefined') {
            if (typeof $scope.searchLISelectedValues.LineItemTypes !== 'undefined') {
                lstLineItemTypes = String($scope.searchLISelectedValues.LineItemTypes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.Timekeepers !== 'undefined') {
                lstTimekeepers = String($scope.searchLISelectedValues.Timekeepers).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.ComplianceCodes !== 'undefined') {
                var compliancecodeList = $scope.listComplianceCodesOptions.dataSource.data();
                if (compliancecodeList != undefined && compliancecodeList != null) {
                    var compliance_code = compliancecodeList.map(function (item) { return item.Code; });
                    $scope.searchLISelectedValues.ComplianceCodes = $scope.searchLISelectedValues.ComplianceCodes.filter(function (el) {
                        return compliance_code.includes(el);
                    });
                }
                lstComplianceCodes = String($scope.searchLISelectedValues.ComplianceCodes).replace("[", "").replace("]", "");

            }
            if (typeof $scope.searchLISelectedValues.ReductionTypes !== 'undefined') {

                var reductionTypesList = $scope.listReductionTypesOptions.dataSource.data();
                if (reductionTypesList != undefined && reductionTypesList != null) {
                    var reduction_type = reductionTypesList.map(function (item) { return item.Code; });
                    $scope.searchLISelectedValues.ReductionTypes = $scope.searchLISelectedValues.ReductionTypes.filter(function (el) {
                        return reduction_type.includes(el);
                    });
                }
                lstReductionTypes = String($scope.searchLISelectedValues.ReductionTypes).replace("[", "").replace("]", "");

            }
            if (typeof $scope.searchLISelectedValues.TrackCodes !== 'undefined') {
                var trackCodeList = $scope.listTrackCodesOptions.dataSource.data();
                if (trackCodeList != undefined && trackCodeList != null) {
                    var track_code = trackCodeList.map(function (item) { return item.Code; });
                    $scope.searchLISelectedValues.TrackCodes = $scope.searchLISelectedValues.TrackCodes.filter(function (el) {
                        return track_code.includes(el);
                    });
                }
                lstTrackCodes = String($scope.searchLISelectedValues.TrackCodes).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.UtbmsTasks !== 'undefined') {
                lstUTBMSTask = String($scope.searchLISelectedValues.UtbmsTasks).replace("[", "").replace("]", "");
            }
            if (typeof $scope.searchLISelectedValues.UtbmsActivities !== 'undefined') {
                lstUTBMSActivities = String($scope.searchLISelectedValues.UtbmsActivities).replace("[", "").replace("]", "");
            }
        }

        $scope.searchLISelectedValues.groupBy = [];

        objFilterAreaValues.MatterLevel = matterLevelVal;
        objFilterAreaValues.CaseLevel = caseLevelVal;
        objFilterAreaValues.StartDate = invFromDate;
        objFilterAreaValues.ToDate = invToDate;
        objFilterAreaValues.Narrative = filterNarrTypeVal;
        objFilterAreaValues.NarrativeDataItem = dataItemValue;
        objFilterAreaValues.LineItemTypes = $scope.searchLISelectedValues.LineItemTypes;
        objFilterAreaValues.Timekeepers = $scope.searchLISelectedValues.Timekeepers;
        objFilterAreaValues.ComplianceCodes = $scope.searchLISelectedValues.ComplianceCodes;
        objFilterAreaValues.ReductionTypes = $scope.searchLISelectedValues.ReductionTypes;
        objFilterAreaValues.TrackCodes = $scope.searchLISelectedValues.TrackCodes;
        objFilterAreaValues.UtbmsTasks = $scope.searchLISelectedValues.UtbmsTasks;
        objFilterAreaValues.UtbmsActivities = $scope.searchLISelectedValues.UtbmsActivities;
        objFilterAreaValues.groupBy = groupByVal;
        lineItemFilterAreaValues.Values.push(objFilterAreaValues);
        sessionStorage.setItem("LineItemFilterAreaValues", JSON.stringify(lineItemFilterAreaValues));

        //Get last saved in DB default sorting
        if ((sessionStorage.getItem("invoiceLISortingSetAsDefault") != undefined) && (sessionStorage.getItem("invoiceLISortingSetAsDefault") == "true") && ($scope.searchLISelectedValues.sortOrder != "")) {
            defaultSorting = $scope.searchLISelectedValues.sortOrder;
        }
        else {
            defaultSorting = JSON.parse(sessionStorage.getItem("invoiceLISortListOld"));
            if (defaultSorting == "") {
                defaultSorting = "DATE~ASC";
            }
        }

        //Get latest sorting used on screen
        if ($scope.searchLISelectedValues.sortOrder != "") {
            latestSorting = $scope.searchLISelectedValues.sortOrder;
        }
        else {
            latestSorting = JSON.parse(sessionStorage.getItem("invoiceLISortListOld"));
            if (latestSorting == "") {
                latestSorting = "DATE~ASC";
            }
        }

        return {
            envId: localStorageService.get("userProfileData").EnvId,
            employeeId: localStorageService.get("userProfileData").EmployeeId,
            invoiceIds: LoadFRLineItems === false ? $scope.initialInvoiceIds : lstInvoiceIdsForCompletion.join(","),
            phaseCd: localStorageService.get("invPhaseCode"),
            bLoadForFR: LoadFRLineItems,
            lineItemTypes: lstLineItemTypes,
            timekeepers: lstTimekeepers,
            compCodes: lstComplianceCodes,
            reductionTypes: lstReductionTypes,
            trackCodes: lstTrackCodes,
            utbmstasks: lstUTBMSTask,
            utbmsActivities: lstUTBMSActivities,
            matterLevel: matterLevelVal,
            caseLevel: caseLevelVal,
            narrative: dataItemValue.replace("&", "&amp;"),
            narrativeType: filterNarrTypeVal,
            dateFrom: invFromDate,
            dateTo: invToDate,
            sorting: latestSorting,
            defaultSorting: defaultSorting,
            DisplayGlobalExcludeIcon: $scope.PanelLineItemConfigs.DisplayGlobalExcludeIcon
        };
    };


    $scope.clearFilter = function () {
        if (typeof $scope.searchLISelectedValues !== 'undefined') {
            $scope.searchLISelectedValues.LineItemTypes = [];
            $scope.searchLISelectedValues.Timekeepers = [];
            $scope.searchLISelectedValues.ComplianceCodes = [];
            $scope.searchLISelectedValues.ReductionTypes = [];
            $scope.searchLISelectedValues.TrackCodes = [];
            $scope.searchLISelectedValues.UtbmsTasks = [];
            $scope.searchLISelectedValues.UtbmsActivities = [];
            $scope.searchLISelectedValues.sortOrder = "";
            $scope.searchLISelectedValues.groupBy = "";
        }
        $('#invoiceFrom').data('kendoDatePicker').value("");
        $('#invoiceTo').data('kendoDatePicker').value("");
        $('#invoiceFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#invoiceTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $scope.invoiceIds = $scope.initialInvoiceIds;
        $scope.currentPageVal = 1;

        $("#chkMatterLevel").prop("checked", false);
        $("#chkCaseLevel").prop("checked", false);

        $scope.MatterLevel = false;
        $scope.CaseLevel = false;

        $scope.FilterSearchActualValues();

        $("#rdNarrative1").prop("checked", false);
        $("#rdNarrative2").prop("checked", false);
        $("#rdNarrative3").prop("checked", true);
        $scope.filterNarrType = "ALL";
        $("#rdNarrative4").prop("checked", false);
        $("#txtDataitem")[0].value = "";
        $scope.txtSortitem = $scope.valSortDb;

        $scope.searchLISelectedValues.groupBy = [];
        $('#groupByHeader').prop("checked", false);
        $('#groupByitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").removeAttr('checked');
        });

        localStorageService.add("invoiceLISortListForTextArea", '');
        sessionStorage.removeItem("LineItemFilterAreaValues");
        sessionStorage.removeItem("invoiceLISortingSetAsDefault");
        sessionStorage.removeItem("SortingItemArray");

        $scope.MainGridReadByGroup();
    }

    $scope.sortCriteria = function () {
        $scope.oldtextvalue = $scope.txtSortitem;
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/InvoiceLineItemsSort.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogInvLISort"), $scope.dialogInvLISort, $scope.Labels.lblLineItemSortTitle, _url, $(window).width() - 850 + "px", $(window).height() - 342 + "px", null, $scope.onInvoiceSortClose);
    }
    function CalculatemaxPageNumber(totalRows) {
        var pageSize = 50
        var n = parseInt(totalRows / pageSize);
        var r = totalRows % pageSize == 0 ? 0 : 1;
        maxPageNumber = n + r;

        return maxPageNumber;
    }
    function parseJSONStr(objList) {
        if (objList !== null) {
            var jsonStr = objList;
            return jsonStr;
        }
        else {
            return [];
        }
    }

    $scope.PanelLineItemGridOptions.navigatable = true;
    $scope.PanelLineItemGridOptions.filterable = false;
    $scope.PanelLineItemGridOptions.sortable = false;
    $scope.PanelLineItemGridOptions.groupable = false;
    $scope.PanelLineItemGridOptions.autoBind = false;

    function TextToGridColumns(field) {

        switch (field) {
            case "Line Item Type":
                return 'TypeDesc';
            case "Compliance Code":
                return 'CompCode';
            case "Reduction Type":
                return 'ReductionTypeCd';
            case "Invoice Id":
                return 'InvoiceId';
            case "Matter Id":
                return 'MatterId';
            default:
                return field;
        }
    }

    function PrepareGroupArray() {

        var textAreaString = $scope.txtSortitem;
        if (typeof textAreaString !== 'undefined' && textAreaString != '') {
            var itemArray = textAreaString.split(',');
            if (typeof itemArray !== 'undefined' && itemArray.length > 0) {
                var sortingItemArray = [];

                for (var i = 0; i < itemArray.length - 1; i++) {
                    var item = itemArray[i].split(':');
                    if (typeof item !== 'undefined' && item.length > 0) {
                        item[1] = item[1].trim();

                        sortingItemArray.push({ field: TextToGridColumns(item[0]), dir: item[1] });
                    }
                }

                sessionStorage.setItem("SortingItemArray", JSON.stringify(sortingItemArray));
            }
        }
    }
    PrepareGroupArray();

    //LSS-5612: Start: Added code to increase font size.
    $scope.increaseFontSize = $scope.PanelLineItemConfigs.UseLargeFont === "Y" ? true : false;

    $scope.increaseDecreaseFontSize = function (IncreaseOrSetOriginal) {
        $scope.increaseFontSize = IncreaseOrSetOriginal;
        $scope.PanelLineItemConfigs.UseLargeFont = IncreaseOrSetOriginal ? "Y" : "N";
        if (IncreaseOrSetOriginal) {
            $("#PanelLineItemGrid").addClass("large-font-size");
            document.getElementById("ccMenu").style.width = "180px";
            document.getElementById("tcMenu").style.width = "170px";
        }
        else {
            $("#PanelLineItemGrid").removeClass("large-font-size");
            document.getElementById("ccMenu").style.width = "150px";
            document.getElementById("tcMenu").style.width = "140px";
        }
    };
    //LSS-5612: End

    $scope.ToggleHideSubTotals = function () {
        if ($scope.HideSubTotals) {
            if (collapsedGroups > 0) {
                collapsedGroups = 0;
                $(".k-reset > .k-i-expand").click();
            }
            $(".k-group-col,.k-group-cell,.k-grouping-row, .k-group-footer").hide();
        } else {
            $(".k-group-col,.k-group-cell,.k-grouping-row, .k-group-footer").show();
        }

        sessionStorage.setItem("invoiceLIHideSubTotals", $scope.HideSubTotals);
    }

    $scope.ToggleMatterLevel = function () {
        if (!$scope.MatterLevel) {
            $scope.invoiceIds = $scope.initialInvoiceIds;
        }
        $scope.FilterSearchActualValues();
    }

    $scope.ToggleCaseLevel = function () {
        if (!$scope.CaseLevel) {
            $scope.invoiceIds = $scope.initialInvoiceIds;

        }
        $scope.FilterSearchActualValues();
    }

    $scope.BuildFilterText = function () {
        var txtFilter = "None"

        if (typeof $scope.searchLISelectedValues.LineItemTypes !== 'undefined' && $scope.searchLISelectedValues.LineItemTypes.length > 0) {
            txtFilter = (txtFilter == "None") ? "Line Item Type" : txtFilter + ", Line Item Type";
        }

        if (typeof $scope.searchLISelectedValues.Timekeepers !== 'undefined' && $scope.searchLISelectedValues.Timekeepers.length > 0) {
            txtFilter = (txtFilter == "None") ? "Timekeeper" : txtFilter + ", Timekeeper";
        }

        if (typeof $scope.searchLISelectedValues.ComplianceCodes !== 'undefined' && $scope.searchLISelectedValues.ComplianceCodes.length > 0) {
            txtFilter = (txtFilter == "None") ? "Compliance Code" : txtFilter + ", Compliance Code";
        }

        if (typeof $scope.searchLISelectedValues.ReductionTypes !== 'undefined' && $scope.searchLISelectedValues.ReductionTypes.length > 0) {
            txtFilter = (txtFilter == "None") ? "Reduction Type" : txtFilter + ", Reduction Type";
        }

        if (typeof $scope.searchLISelectedValues.TrackCodes !== 'undefined' && $scope.searchLISelectedValues.TrackCodes.length > 0) {
            txtFilter = (txtFilter == "None") ? "Track Code" : txtFilter + ", Track Code";
        }

        if (typeof $scope.searchLISelectedValues.UtbmsTasks !== 'undefined' && $scope.searchLISelectedValues.UtbmsTasks.length > 0) {
            txtFilter = (txtFilter == "None") ? "UTBMS Task" : txtFilter + ", UTBMS Task";
        }

        if (typeof $scope.searchLISelectedValues.UtbmsActivities !== 'undefined' && $scope.searchLISelectedValues.UtbmsActivities.length > 0) {
            txtFilter = (txtFilter == "None") ? "UTBMS Activity" : txtFilter + ", UTBMS Activity";
        }

        if ($("#chkMatterLevel").is(':checked')) {
            txtFilter = (txtFilter == "None") ? "Matter Level" : txtFilter + ", Matter Level";
        }

        if ($("#chkCaseLevel").is(':checked')) {
            txtFilter = (txtFilter == "None") ? "Case Level" : txtFilter + ", Case Level";
        }

        $scope.txtFilter = txtFilter;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    //$scope.GetCurrentInvoiceIdList = function () {
    //    let uniqueInvoiceIds = [...new Set(Lineitems.map(item => item.InvoiceId))];

    //    if (uniqueInvoiceIds.length > 0) {
    //        $scope.invoiceIds = uniqueInvoiceIds.join(",");

    //    }
    //}

    $scope.PanelLineItemGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                if (!$scope.IsExcellCurrenTPage) {
                    $scope.invoiceIds = $scope.initialInvoiceIds;
                    var gridData = $scope.GetSearchData();
                    gridData.endRec = 50 * (($scope.currentPageVal || 1) - 1);
                    gridData.pageSize = 50;
                    if ($scope.IsExcellAlTrue) {
                        gridData.endRec = 0;
                        gridData.pageSize = $scope.TotalLiCount + 100;
                    }
                    if ($scopeIsFirstTimeLoad)
                        gridData.IsFrstTimeLoad = true;
                    else
                        gridData.IsFrstTimeLoad = false;

                    $.ajax({
                        url: geLineitemsForSearchAPI,
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify(gridData),
                        dataType: "json",
                        cache: false,
                        success: function (result) {
                            //debugger;
                            localStorageService.add("CriteriaXMlForGlobalUpdate", result.CriteriaXMlForGlobalUpdate);
                            if (!$scope.IsExcellAlTrue) {
                                SetColumnOrderFromCriteriaLI('PanelLineItemGrid', $scope.PhaseCode);
                                $scope.TotalLiCount = result.TotalLiCount;
                                $scope.maxPageNumber = CalculatemaxPageNumber(result.TotalWhereCount);
                                Lineitems = result.LineItems;
                                if (result.TotalInvoicelist !== "") {
                                    $scope.invoiceIds = result.TotalInvoicelist;
                                }
                                //$scope.GetCurrentInvoiceIdList();

                                $scope.fRecord = result.fRecord;
                                $scope.lRecord = result.lRecord;
                                $scope.TotalUnits = result.TotalUnits;
                                $scope.TotalAmount = result.TotalAmount;
                                $scope.TotalAuditedUnits = result.TotalAuditedUnits;
                                $scope.TotalAuditedAmount = result.TotalAuditedAmount;
                                $scope.TotalFinalUnits = result.TotalFinalUnits;
                                $scope.TotalFinalAmount = result.TotalFinalAmount;
                                setPagerDataSource($scope.maxPageNumber);
                                options.success(result.LineItems);
                                //if (!bCleanFilter()) {
                                //var panelbar = $("#panelbar");
                                if ($scope.ExpandFilterInd == "N") {
                                    //panelbar.addClass("collapsed");
                                    $("#wrapper").addClass("toggled")
                                }
                                gridRowIndex = localStorageService.get('rowIndex');
                                gridCellIndex = localStorageService.get('cellIndex');
                                var grid = $("#PanelLineItemGrid").data("kendoGrid");
                                var GridHighightdirection = localStorageService.get("HighlightDirection");
                                var direction;
                                var gridgroups = grid.dataSource.group().length;
                                var defaultCellIndexcount = 1 + gridgroups;
                                if (GridHighightdirection != null)
                                    direction = GridHighightdirection;
                                else {
                                    direction = "Down";
                                    gridCellIndex = defaultCellIndexcount;
                                }

                                localStorageService.add("HighlightDirection", null);
                                if (direction == null) direction = "Down";
                                if (gridgroups > 0) {

                                    var models = grid.dataSource._data;
                                    var modelcount = models.length;

                                    if (modelcount > 0) {
                                        if (direction != null && direction == "Down")
                                            RowUid = models[0].uid;
                                        else if (direction != null && direction == "Up")
                                            RowUid = models[modelcount - 1].uid;
                                        var row = grid.table.find("[data-uid=" + RowUid + "]");

                                        grid.select(row);
                                        gridRowIndex = grid.select().index();
                                        gridCellIndex = gridCellIndex == null || gridCellIndex == 0 ? defaultCellIndexcount : parseInt(gridCellIndex, 10);
                                        if ($scope.PagevalModified)
                                            $scope.PagevalModified = false;
                                    }

                                    if (gridRowIndex > -1) {

                                        if (gridCellIndex !== (17 + gridgroups) && gridCellIndex !== (30 + gridgroups)) {
                                            grid.editCell(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(17 + gridgroups));
                                            grid.closeCell();
                                            if (grid.current()) {
                                                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + gridCellIndex + ')');
                                                grid.current(currentselectedtd);
                                            }
                                            $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex)).closest("table").focus();
                                        }
                                        else {
                                            grid.editCell(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex));
                                        }
                                    }
                                }
                                else {

                                    if ($scope.PagevalModified) {
                                        gridRowIndex = 0;
                                        gridCellIndex = 1;
                                        $scope.PagevalModified = false;
                                    }
                                    if (gridRowIndex != null && gridCellIndex != null) {
                                        $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex)).closest("table").focus();
                                        grid.editCell(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex));
                                        // grid.current(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex));
                                    }
                                    else {
                                        $(grid.tbody.find("tr").eq(1).find("td").eq(1)).closest("table").focus();
                                    }
                                }

                                localStorageService.remove('tab');
                                var gridElement = $("#PanelLineItemGrid");
                                kendo.ui.progress(gridElement, false);
                                $(window).scrollTop(0);
                                if (localStorageService.get("UnblockDataSave") == "Save" || localStorageService.get("ReblockData") == "Save") {
                                    localStorageService.add("UnblockDataSave", null);
                                    localStorageService.add("ReblockData", null);
                                    grid.content[0].scrollTop = $scope.UnblockScroll;
                                }
                            }
                            else {
                                var grid = $("#PanelLineItemGrid").data("kendoGrid");
                                var gridElement = $("#PanelLineItemGrid");
                                kendo.ui.progress(gridElement, false);
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                                options.success(result.LineItems);
                            }

                            $scope.IsExcellAlTrue = false;
                            //LSS-5612: Added code to increase font size.
                            if ($scope.PanelLineItemConfigs.UseLargeFont === "Y") {
                                $scope.increaseDecreaseFontSize(true);
                            }

                            $scope.BuildFilterText();
                        },
                        error: function (result) {
                            $scope.IsExcellAlTrue = false;
                            $scope.IsExcellCurrenTPage = false;
                            console.log(result.responseText);  //  alert(result);
                        }
                    });
                }
                else {
                    var grid = $("#PanelLineItemGrid").data("kendoGrid");
                    $scope.IsExcellCurrenTPage = false;
                    options.success(Lineitems);
                }

            }
        },
        serverPaging: true,
        pageSize: $scope.PanelLineItemGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "CompCode",
                fields: {
                    Id: {
                        type: "string",
                        editable: false
                    },
                    Index: {
                        type: "number",
                        editable: false
                    },
                    Date: {
                        type: "date",
                        editable: false
                    },
                    HasComments: {
                        type: "string",
                        editable: false
                    },
                    HasHistory: {
                        type: "string",
                        editable: false
                    },
                    HasRNLComments: {
                        type: "string",
                        editable: false
                    },
                    ReductionTypeCd: {
                        type: "string",
                        editable: false
                    },
                    ReviewedInd: {
                        type: "string",
                        editable: false
                    },
                    Timekeeper: {
                        type: "string",
                        editable: false
                    },
                    Narrative: {
                        type: "string",
                        editable: false
                    },
                    CompCode: {
                        type: "string",
                        editable: true,
                        validation: {
                            required: true,
                            compcodevalidation: function (input) {
                                if ($('#compcode').val() != "") {
                                    if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                        $('#compcode').select();
                                        setTimeout(function () {
                                            $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                        });
                                        $scope.StopTabbing = true;
                                        return false;
                                    }
                                    if ($scope.ShowComplianceErrorMsg == false || $scope.ShowDuplicateErrorMsg == false) {
                                        //if ($scope.enterPressed != true)
                                        $scope.addCompcode(SelectedLineItem.InvoiceId);
                                        //$scope.enterPressed = false;
                                        if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                            setTimeout(function () {
                                                $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                            });
                                            $scope.StopTabbing = true;
                                            return false;
                                        }
                                    }
                                }
                                else if ($scope.ShowComplianceErrorMsg == false || $scope.ShowDuplicateErrorMsg == false) {
                                    //$scope.addCompcode(SelectedLineItem.InvoiceId);
                                    if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                        setTimeout(function () {
                                            $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                        });
                                        $scope.StopTabbing = true;
                                        return false;
                                    }
                                }
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                        // editable: false
                    },
                    lstCompCodes: {
                    },
                    LiSeq: {
                        type: "number",
                        editable: false
                    },
                    SequenceNumber: {
                        type: "string",
                        editable: false
                    },
                    Rate: {
                        type: "number",
                        format: "{0:n4}",
                        editable: false
                    },
                    Units: {
                        type: "number",
                        format: "{0:n2}",
                        editable: false
                    },
                    Amount: {
                        type: "number",
                        format: "{0:n2}",
                        editable: false
                    },
                    AuditedRate: {
                        type: "number",
                        format: "{0:n4}",
                        validation: {
                            min: 0,
                            required: true,
                            auditedratevalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Rate = dataItem.Rate;
                                var Units = dataItem.Units;
                                var AuditedUnits = dataItem.AuditedUnits;
                                var Amount = dataItem.Amount;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                //var CalcAmount = AuditedUnits * input.val();
                                var CalcAmount = parseFloat(AuditedUnits * inputval).toFixed(2);

                                input.attr("data-auditedratevalidation-msg", "");

                                if (inputval === "") {
                                    input.attr("data-auditedratevalidation-msg", $scope.Labels.AuditedRateNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);

                                }
                                else if (Rate < inputval) {
                                    input.attr("data-auditedratevalidation-msg", $scope.Labels.AuditedRateValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                    input.val() = 0;
                                }
                                else if (Units < AuditedUnits && Rate > inputval && CalcAmount > Amount) {
                                    input.attr("data-auditedratevalidation-msg", $scope.Labels.AuditedRateCalValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (CalcAmount > Amount) {
                                    input.attr("data-auditedratevalidation-msg", $scope.Labels.AuditedRateCalValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }

                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    AuditedUnits: {
                        type: "number",
                        format: "{0:n2}",
                        validation: {
                            min: 0,
                            required: true,
                            auditedunitvalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Units = dataItem.Units;
                                var AuditedRate = dataItem.AuditedRate;
                                var Amount = dataItem.Amount;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                //var CalcAmount = AuditedRate * input.val();
                                var CalcAmount = parseFloat(AuditedRate * inputval).toFixed(2);
                                input.attr("data-auditedunitvalidation-msg", "");

                                if (inputval === "") {
                                    input.attr("data-auditedunitvalidation-msg", $scope.Labels.AuditedUnitNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Math.sign(inputval) === -1) {
                                    var errMsg = 'Error - Invalid number in Audited unit field';
                                    input.attr("data-auditedunitvalidation-msg", errMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Units < inputval && CalcAmount > Amount) {
                                    input.attr("data-auditedunitvalidation-msg", $scope.Labels.AuditedUnitValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    AuditedAmount: {
                        type: "number",
                        format: "{0:n2}",
                        editable: false
                    },
                    FinalRate: {
                        type: "number",
                        format: "{0:n4}",
                        editable: $scope.PhaseCode === 'RES' ? true : false,
                        validation: {
                            min: 0,
                            required: true,
                            finalratevalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Rate = dataItem.Rate;
                                var Units = dataItem.Units;
                                var FinalUnits = dataItem.FinalUnits;
                                var Amount = dataItem.Amount;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                var CalcAmount = parseFloat(FinalUnits * inputval).toFixed(2);
                                //var CalcAmount = FinalUnits * input.val();

                                if (inputval === "") {
                                    input.attr("data-finalratevalidation-msg", $scope.Labels.FinalRateNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Rate < inputval) {
                                    input.attr("data-finalratevalidation-msg", $scope.Labels.FinalRateValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Units < FinalUnits && Rate > inputval && CalcAmount > Amount) {
                                    input.attr("data-finalratevalidation-msg", $scope.Labels.FinalRateCalValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (CalcAmount > Amount) {
                                    input.attr("data-finalratevalidation-msg", $scope.Labels.FinalRateCalValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }

                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    FinalUnits: {
                        type: "number",
                        format: "{0:n2}",
                        editable: $scope.PhaseCode === 'RES' ? true : false,
                        validation: {
                            min: 0,
                            required: true,
                            finalunitsvalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Units = dataItem.Units;
                                var FinalRate = dataItem.FinalRate;
                                var Amount = dataItem.Amount;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                //var CalcAmount = FinalRate * input.val();
                                var CalcAmount = parseFloat(FinalRate * inputval).toFixed(2);
                                if (inputval === "") {
                                    input.attr("data-finalunitsvalidation-msg", $scope.Labels.FinalUnitsNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Math.sign(inputval) === -1) {
                                    var errMsg2 = 'Error - Invalid number in Final unit field';
                                    input.attr("data-finalunitsvalidation-msg", errMsg2);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Units < inputval && CalcAmount > Amount) {
                                    input.attr("data-finalunitsvalidation-msg", $scope.Labels.FinalUnitValidationMsg + CalcAmount);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    FinalAmount: {
                        type: "number",
                        format: "{0:n2}",
                        editable: false
                    },
                    ReconRate: {
                        type: "number",
                        format: "{0:n4}",
                        editable: $scope.PhaseCode === 'IRE' ? true : false,
                        validation: {
                            min: 0,
                            required: true,
                            reconratevalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Rate = dataItem.Rate;
                                var FinalRate = dataItem.FinalRate;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                var ReconRate = inputval;
                                var ReconUnits = dataItem.ReconUnits;
                                var Amount = dataItem.Amount;
                                var CalcAmount = parseFloat(ReconRate * ReconUnits).toFixed(2);
                                if (inputval == "") {
                                    input.attr("data-reconratevalidation-msg", $scope.Labels.ReconRateNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                if (Rate < inputval) {
                                    input.attr("data-reconratevalidation-msg", $scope.Labels.ReconRateValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (CalcAmount > Amount) {
                                    input.attr("data-reconratevalidation-msg", "Total Recon amount cannot be greater than Original Amount");
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (!$scope.ValidReconAmount(ReconRate, ReconUnits)) {
                                    $scope.InvalidReconAmount = true;
                                    $scope.$apply();
                                    //input.attr("data-reconratevalidation-msg", $scope.Labels.ReconRateLessThanFinalValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                //else if (FinalRate > input.val()) {
                                //    input.attr("data-reconratevalidation-msg", $scope.Labels.ReconRateLessThanFinalValidationMsg);
                                //    $scope.StopTabbing = true;
                                //    return /^[A-Z]/.test(input.val());
                                //}
                                $scope.InvalidReconAmount = false;
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    ReconUnits: {
                        type: "number",
                        format: "{0:n2}",
                        editable: $scope.PhaseCode === 'IRE' ? true : false,
                        validation: {
                            min: 0,
                            required: true,
                            reconunitvalidation: function (input) {
                                var row = input.closest("tr");
                                var grid = row.closest("[data-role=grid]").data("kendoGrid");
                                var dataItem = grid.dataItem(row);
                                var Units = dataItem.Units;
                                var OrgAmount = dataItem.Amount;
                                var ReconRate = dataItem.ReconRate;
                                var inputval = grid.current().find('input').length > 0 ? grid.current().find('input')[grid.current().find('input').length - 1].value : input.val();
                                var ReconUnits = inputval;
                                //var CalcAmount = ReconRate * inputval;
                                var CalcAmount = parseFloat(ReconRate * ReconUnits).toFixed(2);
                                input.attr("data-reconunitvalidation-msg", "");
                                if (inputval == "") {
                                    input.attr("data-reconunitvalidation-msg", $scope.Labels.ReconUnitsNotEmptyMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                if (Units < inputval) {
                                    input.attr("data-reconunitvalidation-msg", $scope.Labels.ReconUnitValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (Math.sign(inputval) === -1) {
                                    var errMsg3 = 'Error - Invalid number in Recon unit field';
                                    input.attr("data-reconunitvalidation-msg", errMsg3);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (CalcAmount > OrgAmount) {
                                    input.attr("data-reconratevalidation-msg", "Total Recon amount cannot be greater than Original Amount");
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                else if (!$scope.ValidReconAmount(ReconRate, ReconUnits)) {

                                    $scope.InvalidReconAmount = true;
                                    $scope.$apply();
                                    //input.attr("data-reconunitvalidation-msg", $scope.Labels.ReconRateLessThanFinalValidationMsg);
                                    $scope.StopTabbing = true;
                                    return /^[A-Z]/.test(inputval);
                                }
                                //else if (CalcAmount.toFixed(2) > OrgAmount) {
                                //    input.attr("data-reconunitvalidation-msg", $scope.Labels.ReconRateLessThanFinalValidationMsg);
                                //    $scope.StopTabbing = true;
                                //    return /^[A-Z]/.test(input.val());
                                //}
                                $scope.InvalidReconAmount = false;
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    ReconAmount: {
                        type: "number",
                        format: "{0:n2}",
                        editable: false
                    },
                    TrackCode: {
                        type: "string",
                        editable: $scope.PhaseCode === 'IRE' ? $scope.isReconTCAllowed === "Y" ? true : false : true,
                        validation: {
                            required: true,
                            trackcodevalidation: function (input) {
                                if ($('#Trackcode').val() != "") {
                                    if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                        $('#Trackcode').select();
                                        setTimeout(function () {
                                            $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                        });
                                        $scope.StopTabbing = true;
                                        return false;
                                    }
                                    if ($scope.ShowComplianceErrorMsg == false || $scope.ShowDuplicateErrorMsg == false) {
                                        $scope.addTrackcode(SelectedLineItem.InvoiceId);
                                        if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                            setTimeout(function () {
                                                $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                            });
                                            $scope.StopTabbing = true;
                                            return false;
                                        }
                                    }
                                }
                                else if ($scope.ShowComplianceErrorMsg == false || $scope.ShowDuplicateErrorMsg == false) {
                                    //$scope.addTrackcode(SelectedLineItem.InvoiceId);
                                    if ($scope.ShowComplianceErrorMsg == true || $scope.ShowDuplicateErrorMsg == true) {
                                        setTimeout(function () {
                                            $("#PanelLineItemGrid").find(".k-tooltip-validation").hide();
                                        });
                                        $scope.StopTabbing = true;
                                        return false;
                                    }
                                }
                                $scope.StopTabbing = false;
                                return true;
                            }
                        }
                    },
                    MatterId: {
                        type: "string",
                        editable: false
                    },
                    TypeCode: {
                        type: "string",
                        editable: false
                    },
                    InvoiceId: {
                        type: "string",
                        editable: false
                    },
                    lstTrackCodes: {
                    }
                }
            },
            total: function (response) {
                return $scope.TotalLiCount;
            }
        }
    });

    $("#PanelLineItemGrid").on("mousedown", "tr.k-grouping-row a", function () {
        if ($(this).hasClass("k-i-expand")) {
            collapsedGroups = collapsedGroups - 1;
        } else {
            collapsedGroups = collapsedGroups + 1;
        }
    });

    $scope.PanelLineItemGridOptions.columns = [
        {
            field: "Index",
            groupable: false,
            title: $scope.Labels.IndexColumn,
            //attributes: { class: "editable-cell" },
            width: "4%",
            template: kendo.template($('#LineItemIcons').html()),
        },
        {
            field: "InvoiceId",
            title: "Invoice",
            hidden: true,
            menu: false,
        },
        {
            field: "MatterId",
            title: "Matter",
            hidden: true,
            menu: false,
        },
        {
            field: "TypeCode",
            hidden: true,
            menu: false,
        },
        {
            field: "TypeDesc",
            title: "Line Item Type",
            hidden: true,
            menu: false,
        },
        {
            field: "ReductionTypeCd",
            title: "Reduction Type",
            groupHeaderTemplate: function (data) {
                return 'Reduction Type: ' + (data.value == 'zzz' ? 'N/A' : data.value);
            },
            hidden: true,
            menu: false,
        },
        {
            field: "ReconsiderationAppeal",
            title: "Appealed",
            hidden: true,
            menu: false
        },
        {
            field: "PrimaryCC",
            title: "Comp Code",
            groupHeaderTemplate: function (data) {
                return 'Comp Code: ' + (data.value == null ? 'N/A' : data.value);
            },
            hidden: true,
            menu: false
        },
        {
            field: "Date",
            title: $scope.Labels.DateColumn,
            minScreenWidth: mobileWidth,
            template: "#= (Date === null?' ':kendo.toString(kendo.parseDate(Date), 'MM/dd/yyyy'))#",
            format: "{0:MM/dd/yyyy}",
            width: "6%",
        }, {
            field: "HasComments",
            title: $scope.Labels.HasCommentsColumn,
            //width: $scope.PhaseCode === 'IRE' ? "20px" : "40px",
            hidden: true,
            menu: false,
            // minScreenWidth: mobileWidth
        }, {
            field: "HasHistory",
            title: $scope.Labels.HasHistoryColumn,
            hidden: true,
            menu: false,
            //width: $scope.PhaseCode === 'IRE' ? "20px" : "40px",
            //minScreenWidth: mobileWidth
        }, {
            field: "HasRNLComments",
            title: $scope.Labels.HasRNLCommentsColumn,
            //width: $scope.PhaseCode === 'IRE' ? "20px" : "40px",
            hidden: true,
            menu: false,
            //minScreenWidth: mobileWidth
        }, {
            field: "ReviewedInd",
            title: $scope.Labels.ReviewedIndColumn,
            hidden: true,
            menu: false
        }, {
            field: "LiSeq",
            groupable: false,
            minScreenWidth: tabletWidth,
            title: $scope.Labels.LiSeqColumn,
            template: kendo.template($('#griddatetemplate').html()),
            width: "6%"
        }, {
            field: "Timekeeper",
            minScreenWidth: tabletWidth,
            title: $scope.Labels.TimekeeperColumn,
            attributes: { class: "editable-cell" },
            template: function (record) {
                var tkVal = record.Timekeeper === "FLATRED" ? record.Timekeeper : "<a href='#' tabindex='-1' class='link tklink' title='" + record.TKToolTip + "'>" + record.Timekeeper + "</a>";

                if (record.TypeCode === 'E') {
                    tkVal = "<span title='" + record.Timekeeper + "'>" + record.Timekeeper + "</span>";
                }
                return tkVal;
            },
            width: "4%"
        }, {
            field: "Narrative",
            groupable: false,
            minScreenWidth: tabletWidth,
            title: $scope.Labels.NarrativeColumn,
            attributes: { class: "editable-cellNarrative" },
            template: kendo.template($('#gridNarrativetemp').html()),
            width: $scope.PhaseCode === 'IRE' ? "20%" : "30%",
            footerTemplate: "<span class='LineItemSubTotal'>Total </span>",
            groupFooterTemplate: function (e) {
                var footer;
                if (e.one == undefined) {
                    footer = '';
                }
                else {
                    if (groupFields.length > 1) {
                        groupIndex = groupIndex + 1;
                        footer = "<span id='groupSpan_" + groupIndex + "' style='float:right;'>Total ";
                    } else {
                        footer = "<span class='LineItemSubTotal'>Total ";
                    }
                    var footerField = "<span> for ";

                    switch (e.one.group.field) {
                        case "TypeDesc":
                            break;
                        case "PrimaryCC":
                            footerField += "Compliance Code";
                            break;
                        case "ReductionTypeCd":
                            footerField += 'Reduction Type';
                            break;
                        case "InvoiceId":
                            footerField += 'Invoice';
                            break;
                        case "MatterId":
                            footerField += 'Matter';
                            break;
                        default:
                            footerField += e.one.group.field;
                    }

                    footerField += " <span style='color:red;'>";

                    if ((e.one.group.value == "zzz") || (!e.one.group.value)) {
                        footerField += 'N/A';
                    } else if (e.one.group.field == "ReconsiderationAppeal") {
                        footerField += '';
                    }
                    else {
                        footerField += e.one.group.value;
                    }

                    footerField += "</span></span>";

                    if (e.one.group.field == "Date") {
                        footerField = "";
                    }

                    footer = footer + footerField + "</span>";

                    if (groupFields.length > 1) {
                        groupLabels.push({ index: groupIndex, field: e.one.group.field, text: footerField });
                    }
                }
                return footer;
            }
        }, {
            field: "CompCode",
            title: $scope.Labels.CompCode,
            width: "7%",
            attributes: { class: "editable-cell textalignleft" },
            minScreenWidth: tabletWidth,
            template: function (record) {
                var MatterUsedCodes = [];
                MatterUsedCodes = $scope.UsedCodes.filter(function (obj) {
                    return obj.includes(record.InvoiceId + "#")
                });
                var mUsedCodes = [];
                if (MatterUsedCodes.length > 0)
                    mUsedCodes = MatterUsedCodes[0].split('#')[1].split(',');
                if ($scope.PhaseCode !== 'IRE') {
                    if (record.CurrentMileStone === "FIN" || record.CurrentMileStone === "IRE" || record.CurrentMileStone === "RCO") {
                        var compCodeArray = record.lstCompCodes;
                        var compCodes = [];
                        $.each(compCodeArray, function (index, item) {
                            var sPREimage = '';
                            if (compCodeArray[index].Phase === "PRE") {
                                if (compCodeArray[index].AiCCInd == "N")
                                sPREimage = "<img style='width:9px;' src='Content/images/appicons/LineItemsPreIcon.gif'>&nbsp;&nbsp;&nbsp;";
                            }
                            if (compCodeArray[index].AiCCInd == "Y") {
                                sPREimage = "<img style='width:10px;' src='Content/images/appicons/AI_Bot.svg'>&nbsp;&nbsp;&nbsp;";
                                //   styleai = "color: rgb(222 184 135);"
                            }

                            if ($scope.ShowBoldFont && mUsedCodes.includes(compCodeArray[index].Code)) {
                                compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                                compCodes.push("<div id='divCompCode' style='font-weight: bolder' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd + "</div></div>");
                            }
                            else {
                                compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                                compCodes.push("<div id='divCompCode' style='font-weight: lighter' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd + "</div></div>");
                            }
                        });
                        return compCodes.join("");
                    }
                    else {
                        $scope.makePrimaryRan = false;
                        $scope.ShowComplianceErrorMsg = false;
                        $scope.ComplianceDuplicateErrorMessage = false;
                        var compCodeArray = record.lstCompCodes.toJSON();
                        var compCodes = [];

                        $.each(compCodeArray, function (index, item) {
                            var sPREimage = '';
                            var styleai = ""
                            if (compCodeArray[index].Phase === "PRE") {
                                if (compCodeArray[index].AiCCInd == "N")
                                    sPREimage = "<img style='width:9px;' src='Content/images/appicons/LineItemsPreIcon.gif'>&nbsp;&nbsp;&nbsp;";
                            }

                            if (compCodeArray[index].AiCCInd == "Y") {
                                sPREimage = "<img style='width:14px;' src='Content/images/appicons/AI_Bot.svg'>&nbsp;&nbsp;&nbsp;";
                                //styleai = "color: rgb(222 184 135);"
                            }

                            if ($scope.ShowBoldFont && mUsedCodes.includes(compCodeArray[index].Code)) {
                                compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                                compCodes.push("<div id='divCompCode' style='font-weight: bolder' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd);
                                compCodes.push("</div></div>");
                            }
                            else {
                                compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                                compCodes.push("<div id='divCompCode' style='font-weight: lighter' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd);
                                compCodes.push("</div></div>");
                            }
                        });
                        return compCodes.join("");
                    }
                }
                else {
                    var compCodeArray = record.lstCompCodes;
                    var compCodes = [];
                    $.each(compCodeArray, function (index, item) {
                        var sPREimage = '';
                        if (compCodeArray[index].Phase === "PRE") {
                            if (compCodeArray[index].AiCCInd == "N")
                                sPREimage = "<img style='width:9px;' src='Content/images/appicons/LineItemsPreIcon.gif'>&nbsp;&nbsp;&nbsp;";
                        }

                        if (compCodeArray[index].AiCCInd == "Y") {
                            sPREimage = "<img style='width:10px;' src='Content/images/appicons/AI_Bot.svg'>&nbsp;&nbsp;&nbsp;";
                            //    styleai = "color: rgb(222 184 135);"
                        }

                        if ($scope.ShowBoldFont && mUsedCodes.includes(compCodeArray[index].Code)) {
                            compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                            compCodes.push("<div style='font-weight: bolder' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd);
                            compCodes.push("</div></div>");
                        }
                        else
                        {
                            compCodes.push("<div class='divCCclass' id='" + compCodeArray[index].Code + record.LiSeq + "'>");
                            compCodes.push("<div style='font-weight: lighter' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd + "</div></div>");
                        }
                    });
                    return compCodes.join("");
                }
            },
            //   editor: GetComplainceCode
            //}, {
            //    field: "lstCompCodes",
            //    title: $scope.Labels.lstCompCodesColumn,
            //    width: "200px",
            //    hidden: true,
            //    menu: false

            editor: GetComplainceCode
            //}, {
            //    field: "lstCompCodes",
            //    title: $scope.Labels.lstCompCodesColumn,
            //    width: "200px",
            //    hidden: true,
            //    menu: false
        },
        {
            field: "Rate",
            groupable: false,
            minScreenWidth: mobileWidth,
            width: $scope.PhaseCode === 'IRE' ? "5%" : "5%",
            attributes: { "class": "textalignright" },
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c4}" : "{0:n4}",
            title: $scope.PhaseCode === 'IRE' ? $scope.Labels.OrgRateColumn : $scope.Labels.RateColumn
        },
        {
            field: "FinalRate",
            groupable: false,
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c4}" : "{0:n4}",
            width: "5%",
            title: $scope.Labels.FinalRateColumn,
            editor: AuditedRateEditor,
            attributes: { "class": "textalignright" },
            hidden: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? true : false,
            menu: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? false : true
        },
        {
            field: "AuditedRate",
            groupable: false,
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c4}" : "{0:n4}",
            title: $scope.Labels.AuditedRateColumn,
            editor: AuditedRateEditor,
            width: "6%",
            attributes: { "class": "editable-cell textalignright" },
            template: kendo.template($('#AuditedRateTemplate').html()),
            hidden: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? true : false,
            menu: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? false : true
        },
        {
            field: "ReconRate",
            groupable: false,
            attributes: { "class": "textalignright" },
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c4}" : "{0:n4}",
            title: $scope.Labels.ReconRateColumn,
            attributes: { class: "editable-cell" },
            editor: ReconRateEditor,
            width: "5%",
            hidden: $scope.PhaseCode === 'IRE' ? false : true,
            menu: $scope.PhaseCode === 'IRE' ? true : false,
            template: function (record) {
                let format = $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c4}" : "{0:n4}";
                let sameInvoice = false;
                $.each($scope.initialInvoiceIds.split(','), function (index, item) {
                    if (record.InvoiceId == item) {
                        sameInvoice = true;
                        return false;
                    }
                });
                if (sameInvoice == false && record.CurrentMileStone === 'RCO' && record.ReconRate != record.FinalRate) {
                    return "<span class='prevRecon'>" + kendo.format(format, record.ReconRate) + "</span>"
                } else {
                    return "<span >" + kendo.format(format, record.ReconRate) + "</span>"
                }
            }
        }, {
            field: "Units",
            groupable: false,
            format: "{0:n2}",
            title: $scope.PhaseCode === 'IRE' ? $scope.Labels.OrgUnitsColumn : $scope.Labels.UnitsColumn,
            width: $scope.PhaseCode === 'IRE' ? "5%" : "5%",
            attributes: { "class": "textalignright" },
            minScreenWidth: tabletWidth,
            footerTemplate: function (record) {
                var footerstring = "";
                footerstring = "<span class='LineItemSubTotal'>" + kendo.toString($scope.TotalUnits, 'n2') + "</span>";
                return footerstring;
            },
            groupFooterTemplate: "<span class='LineItemSubTotal'> #=kendo.toString(sum,'n2')# </span>"
        }, {
            field: "FinalUnits",
            groupable: false,
            format: "{0:n2}",
            width: "5%",
            attributes: { "class": "textalignright" },
            title: $scope.Labels.FinalUnitsColumn,
            hidden: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? true : false,
            menu: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? false : true,
            editor: AuditedUnitsEditor,
            footerTemplate: function (record) {
                var footerstring = "";
                footerstring = "<span class='LineItemSubTotal'>" + kendo.toString($scope.TotalFinalUnits, 'n2') + " </span>";
                return footerstring;
            },
            groupFooterTemplate: "<span class='LineItemSubTotal'>#=kendo.toString(sum,'n2')# </span>"
        }, {
            field: "AuditedUnits",
            groupable: false,
            format: "{0:n2}",
            title: $scope.Labels.AuditedUnitsColumn,
            editor: AuditedUnitsEditor,
            width: "5%",
            attributes: { "class": "editable-cell textalignright", "style": "padding-right:3px;" },
            hidden: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? true : false,
            menu: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? false : true,
            footerTemplate: function (record) {
                var footerstring = "";
                footerstring = "<span class='LineItemSubTotal'>" + kendo.toString($scope.TotalAuditedUnits, 'n2') + "</span>";
                return footerstring;
            },
            groupFooterTemplate: "<span class='LineItemSubTotal'> #=kendo.toString(sum,'n2')# </span>"
        }, {
            field: "ReconUnits",
            groupable: false,
            format: "{0:n2}",
            title: $scope.Labels.ReconUnitsColumn,
            editor: ReconUnitsEditor,
            width: "5%",
            attributes: { "class": "editable-cell textalignright" },
            hidden: $scope.PhaseCode === 'IRE' ? false : true,
            menu: $scope.PhaseCode === 'IRE' ? true : false,
            template: function (record) {
                let sameInvoice = false;
                $.each($scope.initialInvoiceIds.split(','), function (index, item) {
                    if (record.InvoiceId == item) {
                        sameInvoice = true;
                        return false;
                    }
                });
                if (sameInvoice == false && record.CurrentMileStone === 'RCO' && record.ReconUnits != record.FinalUnits) {
                    return "<span class='prevRecon'>" + kendo.format("{0:n2}", record.ReconUnits) + "</span>"
                } else {
                    return "<span >" + kendo.format("{0:n2}", record.ReconUnits) + "</span>"
                }
            }
        }, {
            field: "Amount",
            groupable: false,
            attributes: { "class": "textalignright" },
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c2}" : "{0:n2}",
            title: $scope.PhaseCode === 'IRE' ? $scope.Labels.OrgAmountColumn : $scope.Labels.AmountColumn,
            width: $scope.PhaseCode === 'IRE' ? "5%" : "5%",
            minScreenWidth: tabletWidth,
            footerTemplate: function (record) {
                var footerstring = "";
                footerstring = "<span class='LineItemSubTotal'>" + DollarSymbol + kendo.toString($scope.TotalAmount, 'n2') + "</span>";
                return footerstring;
            },
            groupFooterTemplate: "<span class='LineItemSubTotal'>" + DollarSymbol + "#=kendo.toString(sum,'n2')# </span>"
        }, {
            field: "FinalAmount",
            groupable: false,
            attributes: { "class": "textalignright" },
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c2}" : "{0:n2}",
            title: $scope.Labels.FinalAmountColumn,
            template: kendo.template($('#FinalAmountTemplate').html()),
            hidden: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? true : false,
            menu: ($scope.PhaseCode !== 'RES' && $scope.PhaseCode !== 'IRE') ? false : true,
            width: $scope.PhaseCode === 'IRE' ? "5%" : "5%",
            footerTemplate: function (record) {
                var footerstring = "";
                footerstring = "<span class='LineItemSubTotal'>" + DollarSymbol + kendo.toString($scope.TotalFinalAmount, 'n2') + "</span>";
                return footerstring;
            },
            groupFooterTemplate: "<span class='LineItemSubTotal'>" + DollarSymbol + "#=kendo.toString(sum,'n2')#</span>"
        }, {
            field: "AuditedAmount",
            groupable: false,
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c2}" : "{0:n2}",
            title: $scope.Labels.AuditedAmountColumn,
            attributes: { "class": "textalignright" },
            width: "6%",
            template: kendo.template($('#AuditedAmountTemplate').html()),
            hidden: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? true : false,
            menu: ($scope.PhaseCode === 'RES' || $scope.PhaseCode === 'IRE') ? false : true,
            footerTemplate: function (record) {
                if ($scope.TotalAuditedAmount < 0) {
                    return "<span class='LineItemSubTotal'>" + DollarSymbol + kendo.toString(Math.abs($scope.TotalAuditedAmount), "(0.00)") + "</span>";
                }
                else {
                    return "<span class='LineItemSubTotal'>" + DollarSymbol + kendo.toString($scope.TotalAuditedAmount, "n2") + "</span>";
                }
            },

            groupFooterTemplate: "<span class='LineItemSubTotal'>" + DollarSymbol + "#=kendo.toString(sum,'n2')# </span>"
        }, {
            field: "ReconAmount",
            groupable: false,
            format: $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c2}" : "{0:n2}",
            template: kendo.template($('#ReconAmountTemplate').html()),
            title: $scope.Labels.ReconAmountColumn,
            width: "5%",
            attributes: { "class": "textalignright" },
            hidden: $scope.PhaseCode === 'IRE' ? false : true,
            menu: $scope.PhaseCode === 'IRE' ? true : false,
            template: function (record) {
                let format = $scope.PanelLineItemConfigs.DisplayDollarSigns === "Y" ? "{0:c2}" : "{0:n2}";
                let sameInvoice = false;
                $.each($scope.initialInvoiceIds.split(','), function (index, item) {
                    if (record.InvoiceId == item) {
                        sameInvoice = true;
                        return false;
                    }
                });
                if (sameInvoice == false && record.CurrentMileStone === 'RCO' && record.ReconAmount != record.FinalAmount) {
                    return "<span class='prevRecon'>" + kendo.format(format, record.ReconAmount) + "</span>"
                } else {
                    return "<span >" + kendo.format(format, record.ReconAmount) + "</span>"
                }
            }
        }, {
            field: "TrackCode",
            groupable: false,
            title: $scope.Labels.TrackCodeColumn,
            width: $scope.PhaseCode === 'IRE' ? "5%" : "5%",
            attributes: {
                class: "editable-cell",
                style: "white-space: INITIAL !IMPORTANT;"
            },
            minScreenWidth: tabletWidth,
            template: function (record) {
                var trackCodeArray = record.lstTrackCodes.toJSON();
                var trackCodes = [];
                $.each(trackCodeArray, function (index, item) {
                    trackCodes.push("<div class='divTCclass' id='" + trackCodeArray[index].Id + "-" + record.LiSeq + "'><div id='divTrackCode' title='" + trackCodeArray[index].Description + "'>" + trackCodeArray[index].TrackCd + "</div></div>");
                });
                return trackCodes.join("");
            },
            editor: GetTrackCode
        }
        //, {
        //    field: "SequenceNumber",
        //    groupable: false,
        //    title: $scope.Labels.InvGrdNSequenceNumber,
        //    width: "80px",
        //    attributes: {
        //        style: "white-space: INITIAL !IMPORTANT;"
        //    },
        //    template: "<label class='label-tmpl'><span class='LabelText'>#=SequenceNumber#</span></label>",
        //    minScreenWidth: tabletWidth,
        //    attributes: { "class": "textalignright" },
        //}
        //, {
        //    field: "lstTrackCodes",
        //    title: $scope.Labels.lstTrackCodesColumn,
        //    width: "200px",
        //    hidden: true,
        //    menu: false
        //},
    ];

    $scope.PanelLineItemGridOptions.reorderable = false;
    $scope.PanelLineItemGridOptions.columnMenuInit = function (e) {
        var menu = e.container.find(".k-menu").data("kendoMenu");
        menu.bind("select", function (e) {
            GetColumnDetailToCriteriaLI(colObj, $scope.PhaseCode);
        });
        var mylist = e.container.find(".k-columns-item>ul li");
        var listitems = mylist.children('li').get();
        $.grep(e.sender.columns, function (itemCO1, index) {
            if (itemCO1.field !== 'TrackCode') {
                mylist.find("[data-field=" + itemCO1.field + "]").closest("li").addClass("k-state-disabled");
            }
        });

    }

    $scope.PanelLineItemGridOptions.columnHide = function (e) {
        colObj = e;
    };
    $scope.PanelLineItemGridOptions.columnShow = function (e) {
        colObj = e;
    };

    SetColumnOrderFromCriteriaLI = function (gridId, PhaseCD) {
        var grdID = gridId;
        $.ajax({
            url: getGridColumnsCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                GridId: grdID,
                PageKey: PhaseCD
            },
            cache: false,
            async: false,
            success: function (result) {
                if (!result.ColumnOrder || result.ColumnOrder.length == 0)
                    return;
                var columnsFromCriteria = [];
                var grid = $("#" + gridId).data("kendoGrid");
                $.grep(result.ColumnOrder, function (itemCO, index) {
                    if (itemCO.ColumnKey == 'TrackCode') {
                        if (itemCO.ColHidden == 'Y') {
                            grid.hideColumn(itemCO.ColumnKey);
                        }
                        else
                            grid.showColumn(itemCO.ColumnKey);
                    }
                });
            }
        });
    }

    GetColumnDetailToCriteriaLI = function (e, PhaseCD) {
        var gridId = e.sender.element[0].id;
        columnsOrder = [];
        $.grep(e.sender.columns, function (itemCols, index) {
            columnsOrder.push({
                Sequence: index + 1, field: itemCols.field, title: itemCols.title, hidden: itemCols.hidden
            });
        });
        columnsOrder.splice(e.newIndex, 0, columnsOrder.splice(e.oldIndex, 1)[0]);
        var sequence = 0;
        var xmlString = '<col-order>';
        $.grep(columnsOrder, function (itemColOrder, index) {
            sequence++;
            var colHide;
            if (itemColOrder.hidden == true) colHide = "Y"; else colHide = "N";
            xmlString += '<field seq="' + sequence + '" id="' + itemColOrder.field + '" hidden="' + colHide + '">' + itemColOrder.title + '</field>';
        });
        xmlString = xmlString + '</col-order>';
        $.ajax({
            url: InsertGridColumnCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                CriteriaName: gridId,
                Pagekey: PhaseCD,
                CriteriaDesc: 'GRID - Column Order',
                CriteriaXml: xmlString
            },
            async: true,
        });
    }

    $("#ccMenu").kendoContextMenu({
        target: "#PanelLineItemGrid",
        filter: "#divCompCode",
        open: function (e) {
            var grid = $("#PanelLineItemGrid").data("kendoGrid");
            var row = $(grid.current().closest('tr')[0])[0];
            var selectedGridCell = grid.current().index();
            localStorageService.add("cellIndex", selectedGridCell);
            localStorageService.add("rowIndex", row.rowIndex);
            SelectedLineItem = grid.dataItem(row);
            if ($scope.CheckForPendingLock(SelectedLineItem) == true || SelectedLineItem.CurrentMileStone === "RCO" || SelectedLineItem.CurrentMileStone === "FIN") {
                e.preventDefault();
            }
            else {
                var selectedComp = e.target.innerText.split('-')[1];
                $(".divCCclass").removeAttr('style', 'background-color:orange;');
                $(".divTCclass").removeAttr('style', 'background-color:orange;');
                var divComp = e.target.parentElement.id;
                $("#" + divComp).attr('style', 'background-color:orange;');
                var primaryCCodeObj = $.grep(SelectedLineItem.ComplianceCodes, function (obj) {
                    if (obj.ComplianceCd == selectedComp)
                        return obj;
                });
                var menu = e.sender;
                if (primaryCCodeObj[0].PrimaryInd == "Y")
                    menu.enable("#liMakePrimary", false);
                else {
                    menu.enable("#liMakePrimary", true);
                }
                var vtcMenu = $("#tcMenu").data("kendoContextMenu");
                vtcMenu.close();
            }
        },
        select: function (e) {
            var grid = $("#PanelLineItemGrid").data("kendoGrid");
            var row = $(grid.current().closest('tr')[0])[0];
            var selectedGridCell = grid.current().index();
            localStorageService.add("cellIndex", selectedGridCell);
            localStorageService.add("rowIndex", row.rowIndex);
            SelectedLineItem = grid.dataItem(row);
            SelectedLineItemNotice = grid.dataItem(row);
            var sCompCode = e.target.innerText.split('-')[1];
            if (e.item.id == "liDelete") {
                DeleteCompCode(sCompCode);
            }
            if (e.item.id == "liCopy") {
                $scope.copycompcode(sCompCode);
            }
            if (e.item.id == "liMakePrimary") {
                $scope.makeprimary(sCompCode);
            }
            var divComp = e.target.parentElement.id;
            $("#" + divComp).removeAttr('style', 'background-color:orange;');
        }
    });

    $("#tcMenu").kendoContextMenu({
        target: "#PanelLineItemGrid",
        filter: "#divTrackCode",
        open: function (e) {
            var grid = $("#PanelLineItemGrid").data("kendoGrid");
            var row = $(grid.current().closest('tr')[0])[0];
            var selectedGridCell = grid.current().index();
            localStorageService.add("cellIndex", selectedGridCell);
            localStorageService.add("rowIndex", row.rowIndex);
            SelectedLineItem = grid.dataItem(row);
            $(".divTCclass").removeAttr('style', 'background-color:orange;');
            $(".divCCclass").removeAttr('style', 'background-color:orange;');
            var divTrackCd = e.target.parentElement.id;
            $("#" + divTrackCd).attr('style', 'background-color:orange;');
            var vccMenu = $("#ccMenu").data("kendoContextMenu");
            vccMenu.close();
        },
        select: function (e) {
            var grid = $("#PanelLineItemGrid").data("kendoGrid");
            var row = $(grid.current().closest('tr')[0])[0];
            var selectedGridCell = grid.current().index();
            localStorageService.add("cellIndex", selectedGridCell);
            localStorageService.add("rowIndex", row.rowIndex);
            SelectedLineItem = grid.dataItem(row);
            SelectedLineItemNotice = grid.dataItem(row);
            var TrackId = e.target.parentElement.id;
            var iTrackId = TrackId.split('-')[0];
            if (e.item.id == "litDelete") {
                $scope.delatetrackCode(iTrackId);
            }
            if (e.item.id == "litCopy") {
                $scope.copytrackCode(iTrackId);
            }
            var divTrackCd = e.target.parentElement.id;
            $("#" + divTrackCd).removeAttr('style', 'background-color:orange;');
        }
    });
    setTimeout(function () {
        $("#PanelLineItemGrid").find(".k-grid-toolbar").insertBefore($("#summary-footer"));
    }, 2);

    document.addEventListener('copy', (event) => {
        var range = window.getSelection();
        const selection = document.getSelection();
        event.clipboardData.setData('text/plain', range);
        event.preventDefault();
    });


    $scope.isValidDate = function (currVal) {
        //Declare Regex 
        var rxDatePattern = /^(\d{1,2})(\/|-)(\d{1,2})(\/|-)(\d{4})$/;
        var dtArray = currVal.match(rxDatePattern); // is format OK?

        if (dtArray == null)
            return false;

        //Checks for mm/dd/yyyy format.
        dtMonth = dtArray[1];
        dtDay = dtArray[3];
        dtYear = dtArray[5];

        if (dtMonth < 1 || dtMonth > 12)
            return false;
        else if (dtDay < 1 || dtDay > 31)
            return false;
        else if ((dtMonth == 4 || dtMonth == 6 || dtMonth == 9 || dtMonth == 11) && dtDay == 31)
            return false;
        else if (dtMonth == 2) {
            var isleap = (dtYear % 4 == 0 && (dtYear % 100 != 0 || dtYear % 400 == 0));
            if (dtDay > 29 || (dtDay == 29 && !isleap))
                return false;
        }
        return true;
    };

    $scope.ValidateFilterInputs = function () {
        var inputsValid = true;
        if ($('#invoiceFrom')[0].value !== "" && (!$scope.isValidDate($('#invoiceFrom')[0].value))) {
            bootbox.alert({ message: "The From Date is not a valid date or is not in the correct format. Please use the following format for date entry: MM/DD/YYYY", title: $scope.Labels.MsgTitle });
            inputsValid = false;
        }
        else if ($('#invoiceTo')[0].value !== "" && (!$scope.isValidDate($('#invoiceTo')[0].value))) {
            bootbox.alert({ message: "The To Date is not a valid date or is not in the correct format. Please use the following format for date entry: MM/DD/YYYY", title: $scope.Labels.MsgTitle });
            inputsValid = false;
        }
        return inputsValid;
    }

    $scope.loadPanelLineItemsGrid = function () {
        var filterInputsValid = true;
        if ($("#txtDataitem").val() != "" && ($("#rdNarrative1").prop('checked') == false && $("#rdNarrative2").prop('checked') == false && $("#rdNarrative3").prop('checked') == false && $("#rdNarrative4").prop('checked') == false)) {
            $("#rdNarrative3").prop('checked', true)
        }
        filterInputsValid = $scope.ValidateFilterInputs();
        if (filterInputsValid) {
            $scope.currentPageVal = 1;
            $scopeIsFirstTimeLoad = false;

            RefreshLineItemsGrid();
            //var panelbar = $("#panelbar");
            if ($scope.ExpandFilterInd == "N") {
                //panelbar.addClass("collapsed");
                $("#wrapper").addClass("toggled")
            }
        }
    };

    var groupAggregates = [{ field: "Units", aggregate: "sum" }, { field: "FinalUnits", aggregate: "sum" }, { field: "AuditedUnits", aggregate: "sum" },
    { field: "Amount", aggregate: "sum" }, { field: "FinalAmount", aggregate: "sum" }, { field: "AuditedAmount", aggregate: "sum" }, { field: "Narrative", aggregate: "average" }];

    $scope.MainGridReadByGroup = function () {
        groupFields = [];
        var textAreaString = $scope.txtSortitem;
        if ((sessionStorage.getItem("SortingItemArray") || '') != '') {
            var sortingArrayItem = JSON.parse(sessionStorage.getItem("SortingItemArray"));

            $.each(sortingArrayItem, function (ind, value) {
                var groupField = value.field;

                if (value.field == "CompCode") {
                    groupField = "PrimaryCC";
                }

                if (value.field == "Appealed") {
                    groupField = "ReconsiderationAppeal";
                }

                groupFields.push({ field: groupField, dir: value.dir.toLowerCase(), aggregates: groupAggregates });
            });
        } else {
            groupFields = GroupCommaStringToArray($scope.valSortDb);
        }
        $scope.PanelLineItemGridOptions.dataSource.group(groupFields);

        if (groupFields.length > 1) {
            groupIndex = 0;
            groupLabels = [];
            for (var i = 0; i < groupFields.length; i++) {
                groupLevels[groupFields[i].field] = i;
            }
        }
    }

    function GroupCommaStringToArray(commaSeparatedString) {

        var groupingArray = [];

        if (typeof commaSeparatedString !== 'undefined' && commaSeparatedString != '') {
            var itemArray = commaSeparatedString.split(',');
            if (typeof itemArray !== 'undefined' && itemArray.length > 0) {
                var groupingArray = [];

                for (var i = 0; i < itemArray.length - 1; i++) {
                    var item = itemArray[i].split(':');
                    if (typeof item !== 'undefined' && item.length > 0) {
                        item[1] = item[1].trim();

                        if (item[0].toLowerCase() == "appealed") {
                            groupingArray.push({ field: "ReconsiderationAppeal", dir: item[1].toLowerCase(), aggregates: groupAggregates });
                        }
                        else {
                            groupingArray.push({ field: TextToGridColumns(item[0]), dir: item[1].toLowerCase(), aggregates: groupAggregates });
                        }
                    }
                }
            }
        }

        return groupingArray;
    }

    function bCleanFilter() {
        if (($('#invoiceFrom')[0].value == "") && ($('#invoiceTo')[0].value == "") &&
            ($('#listComplianceCodes')[0].value == "") && ($('#listUTBMSActivities')[0].value == "") &&
            ($('#listTimekeepers')[0].value == "") && ($('#listTrackCodes')[0].value == "") &&
            ($('#listReductionTypes')[0].value == "") && ($('#listUTBMSTask')[0].value == "") &&
            ($('#listLineItemTypes')[0].value == "") &&
            ($("#rdNarrative1").prop('checked') == false) && ($("#rdNarrative2").prop('checked') == false) && ($("#rdNarrative3").prop('checked') == false) && ($("#rdNarrative4").prop('checked') == false) &&
            ($("#chkMatterLevel").prop('checked') == false) && ($("#chkCaseLevel").prop('checked') == false) && ($scope.txtSortitem == ""))
            return true;
        else
            return false;
    }

    function RefreshLineItemsGrid() {
        if ($scope.PanelLineItemGridOptions !== undefined) {
            $scope.MainGridReadByGroup();
            $("#PageVal").data("kendoDropDownList").value(1);
        }
    }
    $scope.invoiceFromOptions = {
        change: function () {
            $scope.fromDateChange('invoice');
        }
    };

    $scope.invoiceToOptions = {
        change: function () {
            $scope.toDateChange('invoice');
        }
    };

    $scope.listLineItemTypesOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    $scope.listTimekeepersOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    function onCCSelect(e) {
        if (e.dataItem.Code === "NOCC") {
            $scope.searchLISelectedValues.ComplianceCodes = [];
            $scope.searchLISelectedValues.ComplianceCodes.push("NOCC");
        }
        if ($scope.searchLISelectedValues.ComplianceCodes == "NOCC")
            if (e.dataItem.Code !== "NOCC")
                e.preventDefault();

    }

    function onTKSelect(e) {
        if (e.dataItem.Code === "NOTK") {
            $scope.searchLISelectedValues.TrackCodes = [];
            $scope.searchLISelectedValues.TrackCodes.push("NOTK");
        }
        if ($scope.searchLISelectedValues.TrackCodes == "NOTK")
            if (e.dataItem.Code !== "NOTK")
                e.preventDefault();
    }

    $scope.listComplianceCodesOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        }),
        select: onCCSelect,
    };

    $scope.listSingleRowRefreshOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    $scope.listReductionTypesOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    $scope.listTrackCodesOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        }),
        select: onTKSelect,
    };


    $scope.listUTBMSTaskOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    $scope.listUTBMSActivitiesOptions = {
        dataTextField: "Element",
        dataValueField: "Code",
        valuePrimitive: true,
        autoClose: false,
        dataSource: new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success([]);
                }
            }
        })
    };

    function selectLoad(result) {
        $scope.listLineItemTypesOptions.dataSource.data(result.Table);
        $scope.listTimekeepersOptions.dataSource.data(result.Table1);
        var CCData = result.Table2;
        var TKData = result.Table4;
        CCData.unshift({ Code: "NOCC", Element: $scope.Labels.PLNI_NOCC });
        TKData.unshift({ Code: "NOTK", Element: $scope.Labels.PLNI_NOTK });
        $scope.listComplianceCodesOptions.dataSource.data(CCData);
        $scope.listReductionTypesOptions.dataSource.data(result.Table3);
        $scope.listTrackCodesOptions.dataSource.data(TKData);
        $scope.listUTBMSTaskOptions.dataSource.data(result.Table5);
        $scope.listUTBMSActivitiesOptions.dataSource.data(result.Table6);
    }

    var GroupByAgg = "aggregates: [{field: \"Units\",   aggregate: \"sum\"},{field: \"FinalUnits\",   aggregate: \"sum\"},{field: \"Amount\",   aggregate: \"sum\"},{field: \"FinalAmount\",   aggregate: \"sum\"}]"

    function fFormFieldExp(selectedValues) {
        var strValue = "";
        if (selectedValues.length > 0) {
            $.grep(selectedValues, function (groupItem) {
                if (strValue !== "") {
                    strValue += ",";
                }
                strValue += "{ field:\"" + groupItem + "\"," + GroupByAgg + "}";
            });
            strValue = "[" + strValue + "]";
        }
        return strValue;
    }

    function fFormExp(selectedValues) {
        var strValue = "";
        $.each(selectedValues, function (key, value) {
            $.each(value, function (field, fValue) {
                if (field == "field") {
                    if (strValue !== "") {
                        strValue += ",";
                    }
                    strValue += "{ field:\"" + fValue + "\"," + GroupByAgg + "}";
                }
            });
        });
        strValue = "[" + strValue + "]";
        return strValue;
    }

    $scope.listViewTemplateLI = $("#LineItemDetails").html();

    $scope.CheckMatterLevelSearchColumns = function () {
        let grid = $("#PanelLineItemGrid").data("kendoGrid");
        if ($scope.PhaseCode !== 'IRE') {
            if (typeof $scope.MatterLevel !== 'undefined' && $scope.MatterLevel === true) {
                grid.showColumn("ReconRate");
                grid.showColumn("ReconUnits");
                grid.showColumn("ReconAmount");
            } else {
                grid.hideColumn("ReconRate");
                grid.hideColumn("ReconUnits");
                grid.hideColumn("ReconAmount");
            }
        } else {
            grid.showColumn("ReconRate");
            grid.showColumn("ReconUnits");
            grid.showColumn("ReconAmount");
        }
    };

    $scope.PanelLineItemGridOptions.dataBound = function (e) {
        var xmlString = '';

        $scope.CheckMatterLevelSearchColumns();
        changePageByKey = false;
        if (groupFields.length > 1) {

            var lastLevel = groupFields.length - 1;
            var lastMaxLevelIndex = 0;

            angular.forEach(groupLabels, function (item, index) {

                if (groupLevels[item.field] < lastLevel) {
                    for (var i = index - 1; i >= 0; i--) {
                        if (groupLevels[groupLabels[i].field] > groupLevels[item.field]) {
                            groupLabels[i].text = item.text + groupLabels[i].text;
                        } else {
                            break;
                        }
                    }
                }
                lastLevel = groupLevels[item.field];

                if (item.field == groupFields[0].field) {
                    for (var i = lastMaxLevelIndex; i < index; i++) {
                        $('#groupSpan_' + groupLabels[i].index).html("Total" + groupLabels[i].text);
                    }
                    lastMaxLevelIndex = index;
                }
            })
        }

        if (critXML != '') {
            $scope.SortCriteriaForPanel = critXML;
        }

        $scope.ToggleHideSubTotals();

        //$(".k-hierarchy-col").hide();
        //$(".k-hierarchy-cell").hide();

        var sort = $scope.PanelLineItemGridOptions.dataSource.sort();
        // Display sorting fields and direction
        if (sort) {
            var sequence = 0;

            xmlString = '<sort-order>';
            for (var i = 0; i < sort.length; i++) {
                switch (sort[i].field) {
                    case "Date":
                        xmlString += '<field seq= "1" order="' + sort[i].dir + '"  id="task_performed_dt" select-name="task_performed_dt" x-name="dateo">Date</field>';
                        break;
                    case "LiSeq":
                        xmlString += '<field seq= "1" order="' + sort[i].dir + '"  id="liseq" select-name="liseq" x-name="liseq">Line Sequence</field>';
                        break;
                    case "Timekeeper":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="timekeeper_initials" select-name="timekeeper_initials" x-name="tk">Timekeeper</field>';
                        break;
                    case "Narrative":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="narrative" select-name="narrative" x-name="narrative">Narrative</field>';
                        break;
                    case "CompCode":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="compliance_cd" select-name="compliance_cd" x-name="compliance-cd">Compliance Code</field>';
                        break;
                    case "Rate":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="rate" select-name="rate" x-name="rate">Rate</field>';
                        break;
                    case "AuditedRate":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="audited_rate" select-name="audited_rate" x-name="audited_rate">Audited Rate</field>';
                        break;
                    case "Units":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="Units" select-name="Units" x-name="Units">Units</field>';
                        break;
                    case "AuditedUnits":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="audited_units" select-name="audited_units" x-name="audited_units">Audited Units</field>';
                        break;
                    case "Amount":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="amount" select-name="amount" x-name="amount">Amount</field>';
                        break;
                    case "AuditedAmount":
                        xmlString += '<field seq="1" order="' + sort[i].dir + '"  id="audited_amount" select-name="audited_amount" x-name="audited_amount">Audited Amount</field>';
                        break;
                }
            }
            xmlString = xmlString + '</sort-order>';

            if ($scope.SortCriteriaForPanel) {
                var xmlDoc = jQuery.parseXML($scope.SortCriteriaForPanel);

                var xmlNode = jQuery.parseXML(xmlString);

                var sortNodes = xmlDoc.getElementsByTagName('sort-order');
                if (sortNodes.length > 0) {
                    for (var i = 0; i < sortNodes.length; i++) {
                        xmlDoc.firstChild.removeChild(sortNodes[i]);
                    }
                }

                xmlDoc.firstChild.appendChild(xmlNode.firstChild);
                critXML = (new XMLSerializer()).serializeToString(xmlDoc);
                $scope.SortCriteriaForPanel = critXML;
            }
        }

        var group = $scope.PanelLineItemGridOptions.dataSource.group();

        if (group.length > 0) {

            xmlString = [];
            for (var i = 0; i < group.length; i++) {
                switch (group[i].field) {
                    case "Date":
                        xmlString.push('<filter name="Date"/>');
                        break;
                    case "LiSeq":
                        xmlString.push('<filter name="Line Sequence"/>');
                        break;
                    case "Timekeeper":
                        xmlString.push('<filter name="Timekeeper"/>');
                        break;
                    case "Narrative":
                        xmlString.push('<filter name="Narrative"/>');
                        break;
                    case "CompCode":
                        xmlString.push('<filter name="Compliance Code"/>');
                        break;
                    case "Rate":
                        xmlString.push('<filter name="Rate"/>');
                        break;
                    case "AuditedRate":
                        xmlString.push('<filter name="Audited Rate"/>');
                        break;
                    case "Units":
                        xmlString.push('<filter name="Units"/>');
                        break;
                    case "AuditedUnits":
                        xmlString.push('<filter name="Audited Units"/>');
                        break;
                    case "Amount":
                        xmlString.push('<filter name="Amount"/>');
                        break;
                    case "AuditedAmount":
                        xmlString.push('<filter name="Audited Amount"/>');
                        break;
                }
            }

            if ($scope.SortCriteriaForPanel) {
                var xmlDoc = jQuery.parseXML($scope.SortCriteriaForPanel);

                //var xmlNode = jQuery.parseXML(xmlString);

                var filterNodes = xmlDoc.getElementsByTagName('filter');
                if (filterNodes.length > 0) {
                    for (var i = 0; i < filterNodes.length; i++) {
                        xmlDoc.firstChild.removeChild(filterNodes[i]);
                    }
                }

                if (xmlString.length > 0) {
                    for (var i = 0; i < xmlString.length; i++) {
                        var xmlNode = jQuery.parseXML(xmlString[i]);
                        xmlDoc.firstChild.appendChild(xmlNode.firstChild);
                    }
                }

                //xmlDoc.firstChild.appendChild(xmlNode.firstChild);
                critXML = (new XMLSerializer()).serializeToString(xmlDoc);
                $scope.SortCriteriaForPanel = critXML;
            }
        }

        //LSS-6260 - Commented call to saveConfigChoicesAPI as it is redundent, and criteria XML is getting saved in API InsertLineItemFilterSortValuesAPI
        //if (critXML != '') {
        //    $.ajax({
        //        url: saveConfigChoicesAPI,
        //        data: {
        //            criteriaXml: critXML,
        //            phase: $scope.PhaseCode
        //        },
        //        dataType: "json",
        //        async: true,
        //        success: function (result) {
        //            //console.log('saveConfigChoicesAPI success');
        //        }
        //    });
        //}
        //LSS-6260 - Complete

        //if (typeof $('.exportMenuTarget-PanelLineItemGrid') === 'undefined' || $('.exportMenuTarget-PanelLineItemGrid').length === 0) {
        //    commonLssService.CheckGrid('LSS Panel Line Item Grid Export', 'PanelLineItemGrid');
        //}
        $scope.lineItemEdit = true;
        $scope.UnblockShow = false;
        this.table.off("click", "a.link", TKHistoryPopup);
        this.table.on("click", "a.link", TKHistoryPopup);
        $('#PanelLineItemGrid').find("table").on("keydown", onGridKeydown);
        var dataSource = this.dataSource;
        this.element.find('tr.k-master-row').each(function () {
            var row = $(this);
            row.find('.k-hierarchy-cell a').hide(); //LSS-5024
            row.find('.k-hierarchy-cell').css("width", "0%");
            //if (typeof (row.data('uid')) != "undefined") {
            //    var data = dataSource.getByUid(row.data('uid'));
            //    if (data.Timekeeper === "FLATRED") {
            //        row.find('.k-hierarchy-cell a').css({ opacity: 0.3, cursor: 'default' }).click(function (e) { e.stopImmediatePropagation(); return false; });
            //    }
            //}
        });
        if ($scope.PanelLineItemConfigs.DisplaySummary === "Y" && localStorageService.get("InvoiceSummaryFirstTimeLoad") === "Y") {
            $scope.showInvoiceSummaryReport();
        }
        $scope.LineItemsFiltersSave();
        var exportingPdf = localStorageService.get("exportingPdf");
        var kGridFooter = $('.k-grid-footer');
        if (typeof exportingPdf != 'undefined' && exportingPdf == "true") {
            if (typeof kGridFooter != 'undefined') {
                kGridFooter.hide();
            }
        } else {
            if (typeof kGridFooter != 'undefined') {
                kGridFooter.show();
            }
        }

        if ($scope.currentPageVal == $scope.maxPageNumber)
            $("#PanelLineItemGrid").find(".k-footer-template").removeAttr('style');
        else
            $("#PanelLineItemGrid").find(".k-footer-template").attr('style', 'display:none;');

        var gridContent = $('#PanelLineItemGrid .k-grid-content');
        $scope.FirstRowUid = gridContent.find("tr:first").data('uid');
        $scope.LastRowUid = gridContent.find("tr:last").data('uid');

        var gridgroups = group.length;
        var models = dataSource.view();

        for (var level = 0; level < gridgroups; level++) {
            regularLines = [];
            $.each(models, function (counter, groupmodel) {
                $.each(groupmodel.items, function (counter, modelitem) {
                    regularLines.push(modelitem);
                });
            });
            models = regularLines;
        }

        if (regularLines.length > 0) {
            var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
            var RowUid = regularLines[0].uid;
            var row = mygrid.table.find("[data-uid=" + RowUid + "]");
            $scope.FromDetailExpand = true; // check to prevent part of code called from grid change event
            mygrid.select(row);
        }

        commonLssService.lssgridDatabound('PanelLineItemGrid', e);
    };
    $scope.PanelLineItemGridOptions.toolbar = kendo.template($("#template").html());
    $scope.PanelLineItemGridOptions.pageable = false;

    $scope.CheckGridRows = function () {
        setTimeout(function () {
            var grid = $("#PanelLineItemGrid").data("kendoGrid");
            if (grid.current() != undefined) {
                var row = grid.current().closest('tr').data('uid');
                if (row == $scope.LastRowUid) {
                    $scope.SameLastRowsFirstTime = true;
                    $scope.SameFirstRowsFirstTime = false;
                }
                else if (row == $scope.FirstRowUid) {
                    $scope.SameLastRowsFirstTime = false;
                    $scope.SameFirstRowsFirstTime = true;
                } else {
                    $scope.SameLastRowsFirstTime = false;
                    $scope.SameFirstRowsFirstTime = false;
                }
            }
        });
    };
    var gridRowIndex = 0;
    var gridCellIndex = 0;
    $scope.isSave = false;
    $scope.CloseOtherPanels = function () {
        $(".k-window-content").each(function () {
            if ($(this).data("kendoWindow") !== null && $(this).data("kendoWindow") !== undefined) {
                $(this).data("kendoWindow").close();
            }
        });
        $scope.closePopup();
        $scope.CloseVWPanel();
    }
    function doHotKeyAction(e) {
        if (e.altKey && e.keyCode !== ALT) {
            e.preventDefault();
            switch (e.keyCode) {
                case ALT_F:
                    $scope.toggleFilterSort();
                    break;
                case ALT_N:
                    $scope.CloseOtherPanels();
                    var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
                    var SelectedRowUId = mygrid.select()[0].dataset.uid;
                    $scope.showLineItemNotes(SelectedRowUId);
                    break;
                default:
                    if ($scope.InvoiceMenuGroups !== undefined) {
                        var WinToOpen = [];
                        $scope.InvoiceMenuGroups.forEach(function (val) {
                            if (val.MenuItems.filter(x => x.altKey == e.keyCode).length > 0)
                                WinToOpen.push(val.MenuItems.filter(x => x.altKey == e.keyCode));

                        });
                        if (WinToOpen.length > 0 && WinToOpen[0] !== undefined) {
                            $scope.CloseOtherPanels();
                            var HtmlName = WinToOpen[0][0].HtmlName;
                            var ToolTip = WinToOpen[0][0].ToolTip;
                            $scope.getCurrentPanelId(HtmlName, ToolTip);
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                    }
                    break;

            }
        }
    }
    $(document).unbind("keydown");
    $(document).keydown(doHotKeyAction);

    function onGridKeydown(e) {
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        var gridgroups = grid.dataSource.group().length;
        var currentselectedtd = '';
        var currentselectedtr = '';
        var gridRatecell = 20;
        var gridUnitcell = 24;
        var gridNarrativecell = 16;
        var gridCCcell = 17;
        var gridTCcell = 30;
        var gridTKcell = 15;
        var gridFinalRatecell = 22;
        var gridFinalCell = 31;
        $scope.EnterKey = false;
        if ($scope.PhaseCode == "ANA" || $scope.PhaseCode == "RVW") { gridRatecell = 20; gridUnitcell = 24 }
        else if ($scope.PhaseCode == "RES") {
            gridRatecell = 19; gridUnitcell = 23
        }
        else if ($scope.PhaseCode == "IRE") {
            gridRatecell = 21; gridUnitcell = 25
        }
        if (e.keyCode == 39)// move right by arrow key
        {

            e.keyCode = 0;// to avoid recursive action of this event
            //  grid.current(currentselectedtd);
            localStorageService.add("tab", 'Y');// to avoid some action to be perform in grid edit event
            currentselectedtd = grid.current().nextAll(".editable-cell:eq(0)");
            var gridRowIndex = localStorageService.get('rowIndex');
            var selectedGridCell = 0;
            if (gridgroups == 0) {
                if (grid.current().find('input')[0] == undefined && (grid.columns[grid.current().index() - 1].field != 'CompCode'
                    && grid.columns[grid.current().index() - 1].field != 'AuditedRate' && grid.columns[grid.current().index() - 1].field != 'ReconRate'
                    && grid.columns[grid.current().index() - 1].field != 'AuditedUnits' && grid.columns[grid.current().index() - 1].field != 'ReconUnits'
                    && grid.columns[grid.current().index() - 1].field != 'TrackCode')) {
                    if ($scope.PhaseCode !== "IRE") {
                        if (grid.current().index() > (gridRatecell + gridgroups) && grid.current().index() < (gridUnitcell + gridgroups))
                            selectedGridCell = gridRatecell;
                        else if (grid.current().index() > (gridUnitcell + gridgroups) && grid.current().index() < (gridTCcell + gridgroups))
                            selectedGridCell = gridUnitcell;
                        else
                            selectedGridCell = grid.current().index() - 1;
                    } else {
                        selectedGridCell = grid.current().index();
                    }
                }
                else
                    selectedGridCell = grid.current().index();
            }
            else {
                if (grid.current().find('input')[0] == undefined && (grid.columns[grid.current().index() - gridgroups - 1].field != 'CompCode'
                    && grid.columns[grid.current().index() - gridgroups - 1].field != 'AuditedRate' && grid.columns[grid.current().index() - gridgroups - 1].field != 'ReconRate'
                    && grid.columns[grid.current().index() - gridgroups - 1].field != 'AuditedUnits' && grid.columns[grid.current().index() - gridgroups - 1].field != 'ReconUnits'
                    && grid.columns[grid.current().index() - gridgroups - 1].field != 'TrackCode')) {
                    if ($scope.PhaseCode !== "IRE") {
                        if (grid.current().index() > (gridRatecell + gridgroups) && grid.current().index() < (gridUnitcell + gridgroups))
                            selectedGridCell = gridRatecell + gridgroups;
                        else if (grid.current().index() > (gridUnitcell + gridgroups) && grid.current().index() < (gridTCcell + gridgroups))
                            selectedGridCell = gridUnitcell + gridgroups;
                        else
                            selectedGridCell = grid.current().index() - 1;
                    } else {
                        selectedGridCell = grid.current().index();
                    }
                }
                else
                    selectedGridCell = grid.current().index();
            }

            if (selectedGridCell == (gridRatecell + gridgroups) && localStorageService.get("cellIndex") > (gridCCcell + gridgroups) && localStorageService.get("cellIndex") < (gridRatecell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridRatecell + gridgroups)).closest("table").focus();
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if ($scope.PhaseCode == "IRE") {
                if (selectedGridCell > (gridTKcell + gridgroups) && selectedGridCell < (gridRatecell + gridgroups)) {
                    selectedGridCell = gridRatecell + gridgroups;
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                    grid.closeCell();
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridRatecell + gridgroups)).closest("table").focus();
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridUnitcell + gridgroups)) {
                    selectedGridCell = gridUnitcell + gridgroups;
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                    grid.closeCell();
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridUnitcell + gridgroups)).closest("table").focus();
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else {
                    if ($scope.isReconTCAllowed === "Y") {
                        if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridTCcell + gridgroups)) {
                            debugger
                            selectedGridCell = gridTCcell + gridgroups;
                            currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                            grid.closeCell();
                            grid.current(currentselectedtd);
                            $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTCcell + gridgroups)).closest("table").focus();
                            grid.editCell(currentselectedtd);
                            localStorageService.add("cellIndex", currentselectedtd.index());
                            return;
                        }
                    }
                    else if (selectedGridCell > (gridRatecell + gridgroups)) {
                        if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                            return;
                        } else {
                            selectedGridCell = gridTKcell + gridgroups;
                            currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                            //grid.closeCell();
                            grid.current(currentselectedtd);
                            $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                            grid.editCell(currentselectedtd);
                            localStorageService.add("cellIndex", currentselectedtd.index());
                            return;
                        }
                    }
                }
            }

            if (selectedGridCell == (gridUnitcell + gridgroups) && localStorageService.get("cellIndex") > (gridRatecell + gridgroups) && localStorageService.get("cellIndex") < (gridUnitcell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridUnitcell + gridgroups)).closest("table").focus();
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if ((localStorageService.get("cellIndex") > (gridUnitcell + gridgroups) && localStorageService.get("cellIndex") < (gridTCcell + gridgroups))
                || ((selectedGridCell == (gridTCcell + gridgroups) && localStorageService.get("cellIndex") < (gridTCcell + gridgroups)))) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTCcell + gridgroups)).closest("table").focus();
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }

            if (selectedGridCell < (gridTKcell + gridgroups) || selectedGridCell >= (gridTCcell + gridgroups)) {
                selectedGridCell = gridTKcell + gridgroups;
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
            }
            if (selectedGridCell === (gridCCcell + gridgroups) && (grid.current().find('input').val() != undefined || grid.columns[grid.current().index() - gridgroups - 1].field == 'Rate')) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                if ($scope.PhaseCode !== "IRE") {
                    if ((grid.columns[grid.current().index() - gridgroups - 1].field == 'Rate') || (grid.current().find('input').val() == "")) {
                        grid.closeCell();
                        grid.editCell(currentselectedtd);
                        localStorageService.add("cellIndex", currentselectedtd.index());
                        return;
                    }
                    $scope.addCompcode($(grid.current()).find('input').attr('invoiceid'));
                    if ($scope.ShowComplianceErrorMsg == false) {
                        grid.editCell(currentselectedtd);
                        localStorageService.add("cellIndex", gridRatecell + gridgroups);
                        localStorageService.add("rowIndex", $(grid.current().closest('tr')[0])[0].rowIndex);
                    } else {
                        return;
                    }
                }

            }
            else if (selectedGridCell === (gridCCcell + gridgroups)) {
                grid.editCell(grid.current());
            }
            if (selectedGridCell === (gridFinalRatecell + gridgroups) || selectedGridCell === (26 + gridgroups) || selectedGridCell === (28 + gridgroups)) {

                return;
                //grid.editCell(currentselectedtd);
            }

            if (selectedGridCell === (gridTCcell + gridgroups) && grid.current().find('input').val() != 'undefined') {
                if ($scope.PhaseCode !== "IRE") {
                    var gridRowIndex = localStorageService.get('rowIndex');
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                    if (grid.current().find('input').val() == "") {
                        grid.closeCell();
                        grid.current(currentselectedtd);
                        $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                        localStorageService.add("cellIndex", currentselectedtd.index());
                        return;
                    }
                    $scope.addTrackcode($(grid.current()).find('input').attr('invoiceid'));
                    if ($scope.istrackcodesuccess == false) { return; }
                    if ($scope.isSave == true) {
                        localStorageService.add("cellIndex", gridCCcell + gridgroups);
                        localStorageService.add("rowIndex", $(grid.current().closest('tr')[0])[0].rowIndex);
                    }
                }
                if (selectedGridCell === (gridCCcell + gridgroups) && grid.current().find('input').val() != 'undefined') {
                    localStorageService.add("cellIndex", gridRatecell + gridgroups);
                    localStorageService.add("rowIndex", $(grid.current().closest('tr')[0])[0].rowIndex);
                }
            }

            if ((selectedGridCell === (gridRatecell + gridgroups) || selectedGridCell === (gridUnitcell + gridgroups)) && grid.current().find('input').val() != 'undefined') {
                if ($scope.PhaseCode !== "IRE")
                    currentselectedtd = selectedGridCell === (gridRatecell + gridgroups) ? $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')') : $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                else
                    currentselectedtd = selectedGridCell === (gridRatecell + gridgroups) ? $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')') : $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');

                currentselectedtr = $(grid.current().closest('tr')[0])[0].rowIndex;
                if (grid.current().find('input')[grid.current().find('input').length - 1] == undefined) {
                    grid.closeCell();
                    if ($scope.PhaseCode !== "IRE") {
                        grid.editCell(currentselectedtd);
                    } else {
                        grid.current(currentselectedtd);
                        $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                    }
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                }
                if ($scope.PhaseCode !== "IRE") {
                    //if (!$scope.StopTabbing) {
                    AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalRate : SelectedLineItem.AuditedRate);
                    AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalUnits : SelectedLineItem.AuditedUnits);
                    if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                        return;
                    } else {
                        FillLineItemObjectForUpdate("LineItem", AuditedRate, AuditedUnits);
                        $scope.SavePanelLineDetails("LineItemOnly", null, null);
                    }
                    //}
                }
                else {
                    AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : SelectedLineItem.ReconRate;
                    AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : SelectedLineItem.ReconUnits;
                    if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                        return;
                    } else {
                        $scope.SavePanelLineDetails("LineItemOnly", AuditedRate, AuditedUnits);
                    }
                }
                if ($scope.isSave == false) {
                    return;
                }

                if ($scope.isSave == true) {
                    if ($scope.PhaseCode !== "IRE")
                        localStorageService.add("cellIndex", selectedGridCell === (gridRatecell + gridgroups) ? gridUnitcell + gridgroups : gridTCcell + gridgroups);
                    else
                        localStorageService.add("cellIndex", selectedGridCell === (gridRatecell + gridgroups) ? gridUnitcell + gridgroups : gridRatecell + gridgroups);

                    localStorageService.add("rowIndex", currentselectedtr);
                    grid.closeCell();
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                }
            }
            if (selectedGridCell === (gridFinalCell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            // grid.editCell(currentselectedtd);// edit cell. it will go to edit event of grid
            localStorageService.add("cellIndex", currentselectedtd.index());
            localStorageService.add("cellIndex", localStorageService.get('cellIndex'));
            localStorageService.add("rowIndex", localStorageService.get('rowIndex'));
            //}
        }
        if (e.keyCode == 37)// move left
        {
            e.keyCode = 0;// to avoid recursive action of this event
            localStorageService.add("tab", 'Y');// to avoid some action to be perform in grid edit event
            currentselectedtd = grid.current();
            var gridRowIndex = localStorageService.get('rowIndex');
            var selectedGridCell = 0;

            if (grid.current().find('input')[0] == undefined && (grid.columns[grid.current().index() - gridgroups - 1].field != 'CompCode'
                && grid.columns[grid.current().index() - gridgroups - 1].field != 'AuditedRate' && grid.columns[grid.current().index() - gridgroups - 1].field != 'ReconRate'
                && grid.columns[grid.current().index() - gridgroups - 1].field != 'AuditedUnits' && grid.columns[grid.current().index() - gridgroups - 1].field != 'ReconUnits'
                && grid.columns[grid.current().index() - gridgroups - 1].field != 'TrackCode')) {
                if ($scope.PhaseCode !== "IRE") {
                    if (grid.current().index() > (gridRatecell + gridgroups) && grid.current().index() < (gridUnitcell + gridgroups))
                        selectedGridCell = gridRatecell;
                    else if (grid.current().index() > (gridUnitcell + gridgroups) && grid.current().index() < (gridTCcell + gridgroups))
                        selectedGridCell = gridUnitcell;
                    else
                        selectedGridCell = grid.current().index() + 1;
                } else {
                    selectedGridCell = grid.current().index();
                }
            }
            else
                selectedGridCell = grid.current().index();
            if ($scope.PhaseCode == "IRE") {
                if (selectedGridCell < (gridTKcell + gridgroups) || selectedGridCell > (gridUnitcell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else if (selectedGridCell > (gridTKcell + gridgroups) && selectedGridCell < (gridRatecell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridUnitcell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                }
            }
            if (selectedGridCell < (gridTKcell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if (selectedGridCell === (gridCCcell + gridgroups) && grid.current().find('input').val() === undefined) {
                grid.editCell(currentselectedtd);
            }
            else if (selectedGridCell === (gridCCcell + gridgroups) && grid.current().find('input').val() == "") {
                grid.closeCell();
                currentselectedtd = grid.current().prev();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridNarrativecell + gridgroups)).closest("table").focus();
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            else if (selectedGridCell === (gridCCcell + gridgroups) && grid.current().find('input').val() != '') {
                if ($scope.PhaseCode !== "IRE") {
                    $scope.addCompcode($(grid.current()).find('input').attr('invoiceid'), e);
                    if ($scope.ShowComplianceErrorMsg == true) { return; }
                }

            }
            if (selectedGridCell === (gridTCcell + gridgroups) && grid.current().find('input').val() != undefined) {
                if ($scope.PhaseCode !== "IRE") {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                    currentselectedtr = $(grid.current().closest('tr')[0])[0].rowIndex;
                    if (grid.current().find('input').val() == "") {
                        grid.closeCell();
                        grid.editCell(currentselectedtd);
                        localStorageService.add("cellIndex", currentselectedtd.index());
                        return;
                    }
                    $scope.addTrackcode($(grid.current()).find('input').attr('invoiceid'));
                    if ($scope.istrackcodesuccess == false) { return; }
                    if ($scope.isSave == true) {
                        grid.editCell(currentselectedtd);
                        localStorageService.add("cellIndex", gridUnitcell + gridgroups);
                        localStorageService.add("rowIndex", currentselectedtr);
                    }
                }
            }
            else if (selectedGridCell === (gridTCcell + gridgroups)) {
                grid.editCell(currentselectedtd);
            }

            if ((selectedGridCell === (gridRatecell + gridgroups) || selectedGridCell === (gridUnitcell + gridgroups))) {
                if (grid.current().find('input')[grid.current().find('input').length - 1] === undefined) {
                    grid.editCell(currentselectedtd);
                }
                if ($scope.PhaseCode !== "IRE")
                    currentselectedtd = selectedGridCell === (gridRatecell + gridgroups) ? $(grid.current().closest('tr')[0]).find('td:eq(' + (gridCCcell + gridgroups) + ')') : $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                else
                    currentselectedtd = selectedGridCell === (gridRatecell + gridgroups) ? $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')') : $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');

                currentselectedtr = $(grid.current().closest('tr')[0])[0].rowIndex;
                if (grid.current().find('input')[grid.current().find('input').length - 1] == undefined)
                    grid.editCell(currentselectedtd)

                if ($scope.PhaseCode !== "IRE") {
                    //if (!$scope.StopTabbing) {
                    AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalRate : SelectedLineItem.AuditedRate);
                    AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalUnits : SelectedLineItem.AuditedUnits);
                    if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                        return;
                    } else {
                        FillLineItemObjectForUpdate("LineItem", AuditedRate, AuditedUnits);
                        $scope.SavePanelLineDetails("LineItemOnly", null, null);
                    }
                    //}
                }
                else {
                    AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : SelectedLineItem.ReconRate;
                    AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? grid.current().find('input')[grid.current().find('input').length - 1].value : SelectedLineItem.ReconUnits;
                    if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                        return;
                    } else {
                        $scope.SavePanelLineDetails("LineItemOnly", AuditedRate, AuditedUnits);
                    }
                }
                localStorageService.add("cellIndex", currentselectedtd.index());
                if ($scope.isSave == false) {
                    return;
                }
                if ($scope.isSave == true) {
                    if ($scope.PhaseCode !== "IRE")
                        localStorageService.add("cellIndex", selectedGridCell === (gridRatecell + gridgroups) ? gridCCcell + gridgroups : gridRatecell + gridgroups);
                    else
                        localStorageService.add("cellIndex", selectedGridCell === (gridRatecell + gridgroups) ? gridUnitcell + gridgroups : gridRatecell + gridgroups);
                    localStorageService.add("rowIndex", currentselectedtr);
                    grid.closeCell();
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridRatecell + gridgroups)).closest("table").focus();
                    grid.editCell(currentselectedtd);
                    return;
                }
            }
            if (selectedGridCell === (gridFinalRatecell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                currentselectedtr = $(grid.current().closest('tr')[0])[0].rowIndex;
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if (selectedGridCell === (11 + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridCCcell + gridgroups) + ')');
                currentselectedtr = $(grid.current().closest('tr')[0])[0].rowIndex;
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if (selectedGridCell >= (gridUnitcell + gridgroups) && selectedGridCell < (gridTCcell + gridgroups)) {
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            // grid.editCell(currentselectedtd);// edit cell. it will go to edit event of grid
            localStorageService.add("cellIndex", currentselectedtd.index());
            localStorageService.add("cellIndex", localStorageService.get('cellIndex'));
            localStorageService.add("rowIndex", localStorageService.get('rowIndex'));
        }
        if (e.keyCode === kendo.keys.TAB) {// when user click tab button
            //var current = grid.current().nextAll(".editable-cell:eq(0)");
            localStorageService.add("tab", 'Y');// to avoid some action to be perform in grid edit event
            e.keyCode = 0;// to avoid recursive action of this event

            $scope.StopTabbing = true;
            var gridRowIndex = localStorageService.get('rowIndex');
            var selectedGridCell = grid.current().index();
            if (selectedGridCell < (gridTKcell + gridgroups) || selectedGridCell > (gridTCcell + gridgroups)) {
                selectedGridCell = gridTKcell + gridgroups;
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if ($scope.PhaseCode == "IRE") {
                if (selectedGridCell > (gridTKcell + gridgroups) && selectedGridCell < (gridRatecell + gridgroups)) {
                    selectedGridCell = gridRatecell + gridgroups;
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                    grid.closeCell();
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridRatecell + gridgroups)).closest("table").focus();
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridUnitcell + gridgroups)) {
                    selectedGridCell = gridUnitcell + gridgroups;
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                    grid.closeCell();
                    grid.current(currentselectedtd);
                    $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridUnitcell + gridgroups)).closest("table").focus();
                    grid.editCell(currentselectedtd);
                    localStorageService.add("cellIndex", currentselectedtd.index());
                    return;
                } else {
                    if ($scope.isReconTCAllowed === "Y") {
                        if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridTCcell + gridgroups)) {
                            debugger
                            selectedGridCell = gridTCcell + gridgroups;
                            currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                            grid.closeCell();
                            grid.current(currentselectedtd);
                            $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTCcell + gridgroups)).closest("table").focus();
                            grid.editCell(currentselectedtd);
                            localStorageService.add("cellIndex", currentselectedtd.index());
                            return;
                        }
                    }
                    else if (selectedGridCell > (gridRatecell + gridgroups)) {
                        selectedGridCell = gridTKcell + gridgroups;
                        currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTKcell + gridgroups) + ')');
                        grid.closeCell();
                        grid.current(currentselectedtd);
                        $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTKcell + gridgroups)).closest("table").focus();
                        grid.editCell(currentselectedtd);
                        localStorageService.add("cellIndex", currentselectedtd.index());
                        return;
                    }
                }




            }
            if (selectedGridCell > (gridCCcell + gridgroups) && selectedGridCell < (gridRatecell + gridgroups)) {
                selectedGridCell = gridRatecell + gridgroups;
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridRatecell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridRatecell + gridgroups)).closest("table").focus();
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }

            if (selectedGridCell > (gridRatecell + gridgroups) && selectedGridCell < (gridUnitcell + gridgroups)) {
                selectedGridCell = gridUnitcell + gridgroups;
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridUnitcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridUnitcell + gridgroups)).closest("table").focus();
                grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if (selectedGridCell > (gridUnitcell + gridgroups) && selectedGridCell < (gridTCcell + gridgroups)) {
                selectedGridCell = gridTCcell + gridgroups;
                currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (gridTCcell + gridgroups) + ')');
                grid.closeCell();
                grid.current(currentselectedtd);
                $(grid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridTCcell + gridgroups)).closest("table").focus();
                if ($scope.PhaseCode != "IRE")
                    grid.editCell(currentselectedtd);
                localStorageService.add("cellIndex", currentselectedtd.index());
                return;
            }
            if ($scope.PhaseCode == "RES") {
                if (localStorageService.get('cellIndex') == (gridCCcell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridRatecell + gridgroups);
                    localStorageService.add('cellIndex', gridRatecell + gridgroups);
                    //if ($("#compcode").val() !== undefined && $("#compcode").val() == "")
                    //    grid.editCell(current);
                } else if (localStorageService.get('cellIndex') == (gridRatecell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridUnitcell + gridgroups);
                    localStorageService.add('cellIndex', gridUnitcell + gridgroups);
                } else if (localStorageService.get('cellIndex') == (gridUnitcell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridTCcell + gridgroups);
                    localStorageService.add('cellIndex', gridTCcell + gridgroups);
                } else if (localStorageService.get('cellIndex') == (gridFinalCell + gridgroups) || grid.current().index() === (gridFinalCell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (1 + gridgroups) + ')');
                    grid.current(currentselectedtd);
                    localStorageService.add('cellIndex', 1 + gridgroups);
                    $(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest("table").focus();
                }
                else if (grid.current().index() === (gridFinalCell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (1 + gridgroups) + ')');
                    grid.current(currentselectedtd);
                    localStorageService.add('cellIndex', 1 + gridgroups);
                    $(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest("table").focus();
                }

                else {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(grid.current().index() + gridgroups);
                    localStorageService.add('cellIndex', grid.current().index() + gridgroups);
                }
            } else if ($scope.PhaseCode == "IRE") {
                if (grid.current().closest("tr").index() == localStorageService.get('rowIndex')) {
                    if (localStorageService.get('cellIndex') == (gridRatecell + gridgroups)) {
                        current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridUnitcell + gridgroups);
                        localStorageService.add('cellIndex', gridUnitcell + gridgroups);
                    } else if (localStorageService.get('cellIndex') == (gridUnitcell + gridgroups)) {
                        current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridRatecell + gridgroups);
                        localStorageService.add('cellIndex', gridRatecell + gridgroups);
                    }
                    else if (localStorageService.get('cellIndex') == (gridFinalCell + gridgroups) || grid.current().index() === (gridFinalCell + gridgroups)) {
                        currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (1 + gridgroups) + ')');
                        grid.current(currentselectedtd);
                        localStorageService.add('cellIndex', 1 + gridgroups);
                        $(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest("table").focus();
                    }
                }
                else {
                    $(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest("table").focus();
                    currentselectedtd = $($(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest('tr')[0]).find('td:eq(' + (1 + gridgroups) + ')');
                    grid.current(currentselectedtd);
                    localStorageService.add('cellIndex', 1 + gridgroups);

                }
            } else {
                if (localStorageService.get('cellIndex') == (gridCCcell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridRatecell + gridgroups);
                    localStorageService.add('cellIndex', gridRatecell + gridgroups);
                    //if ($("#compcode").val() !== undefined && $("#compcode").val() == "")
                    //    grid.editCell(current);
                } else if (localStorageService.get('cellIndex') == (gridRatecell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridCCcell + gridgroups);
                    localStorageService.add('cellIndex', gridCCcell + gridgroups);
                } else if (localStorageService.get('cellIndex') == (gridCCcell + gridgroups)) {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(gridTCcell + gridgroups);
                    localStorageService.add('cellIndex', gridTCcell + gridgroups);
                } else if (localStorageService.get('cellIndex') == (gridFinalCell + gridgroups) || grid.current().index() === (gridFinalCell + gridgroups)) {
                    currentselectedtd = $(grid.current().closest('tr')[0]).find('td:eq(' + (1 + gridgroups) + ')');
                    grid.current(currentselectedtd);
                    localStorageService.add('cellIndex', 1 + gridgroups);
                    $(grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(1 + gridgroups)).closest("table").focus();
                } else {
                    current = grid.tbody.find("tr").eq(localStorageService.get('rowIndex')).find("td").eq(grid.current().index() + gridgroups);
                    localStorageService.add('cellIndex', grid.current().index() + gridgroups);
                }
            }

            if (!$scope.StopTabbing)
                grid.editCell(current);
            // edit cell. it will go to edit event of grid
            localStorageService.add("cellIndex", localStorageService.get('cellIndex'));
            localStorageService.add("rowIndex", localStorageService.get('rowIndex'));
        }
        if (e.keyCode === 40 || e.keyCode === 38) {// when user click up and down arrow

            e.preventDefault();
            localStorageService.add("tab", 'Y');
            var gridArrow = $(this).closest("[data-role=grid]").data("kendoGrid");
            var selectedGridRow = 0;
            var selectedTd;
            var selectedGridCell = gridArrow.current().index();
            if (e.keyCode === 38)// up arrow will move the focus on upward cell of gid
            {
                e.keyCode = 0;
                if (gridgroups > 0)
                    selectedGridCell = localStorageService.get("cellIndex") != null ? parseInt(localStorageService.get("cellIndex"), 10) : 1;

                if (typeof $(gridArrow.current().closest('tr')["0"].previousSibling)[0] == 'undefined') {
                    selectedGridRow = gridArrow.table[0].rows.length - 1;
                } else {
                    selectedGridRow = $(gridArrow.current().closest('tr')["0"].previousSibling)[0].rowIndex;
                }
                if (typeof $(gridArrow.current().closest('tr')["0"].previousSibling)[0] !== 'undefined') {
                    if (selectedGridCell === (gridCCcell + gridgroups) && gridArrow.current().find('input').val() != undefined) {
                        if (gridArrow.current().find('input').val() == "") {
                            HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Up', gridgroups);
                            return;
                        }
                        $scope.addCompcode($(gridArrow.current()).find('input').attr('invoiceid'));
                        if ($scope.ShowComplianceErrorMsg == true) { return; }
                        else {
                            HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Up', gridgroups);
                            if (gridgroups == 0) {
                                localStorageService.add("cellIndex", selectedGridCell);
                                localStorageService.add("rowIndex", selectedGridRow);
                            }
                            return;
                        }
                    }

                    if (selectedGridCell === (gridTCcell + gridgroups) && gridArrow.current().find('input').val() != undefined) {
                        if (gridArrow.current().find('input').val() == "") {
                            HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Up', gridgroups);
                            return;
                        }
                        $scope.addTrackcode($(gridArrow.current()).find('input').attr('invoiceid'));
                        if ($scope.istrackcodesuccess == false) { return; }
                        else {
                            HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Up', gridgroups);
                            if (gridgroups == 0) {
                                localStorageService.add("cellIndex", selectedGridCell);
                                localStorageService.add("rowIndex", selectedGridRow);
                            }
                            return;
                        }
                    }
                    if ((selectedGridCell === (gridRatecell + gridgroups) || selectedGridCell === (gridUnitcell + gridgroups))) {
                        if (gridArrow.current().find('input').val() != undefined) {
                            if ($scope.PhaseCode !== "IRE") {
                                AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? gridArrow.current().find('input').val() : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalRate : SelectedLineItem.AuditedRate);
                                AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? gridArrow.current().find('input').val() : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalUnits : SelectedLineItem.AuditedUnits);
                                if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                                    return;
                                } else {
                                    FillLineItemObjectForUpdate("LineItem", AuditedRate, AuditedUnits);
                                    $scope.SavePanelLineDetails("LineItemOnly", null, null);
                                }
                            }
                            else {
                                AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? gridArrow.current().find('input').val() : SelectedLineItem.ReconRate;
                                AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? gridArrow.current().find('input').val() : SelectedLineItem.ReconUnits;
                                if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                                    return;
                                } else {
                                    $scope.SavePanelLineDetails("LineItemOnly", AuditedRate, AuditedUnits);
                                }
                            }
                            if ($scope.isSave == false) {
                                return;
                            }
                            else {
                                HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Up', gridgroups);
                                if (gridgroups == 0) {
                                    localStorageService.add("cellIndex", selectedGridCell);
                                    localStorageService.add("rowIndex", selectedGridRow);
                                }
                                return;
                            }
                        }
                        else {
                            //gridArrow.editCell(gridArrow.tbody.find("tr").eq(selectedGridRow + 1).find("td").eq(selectedGridCell));

                            if (typeof $(gridArrow.current().closest('tr')["0"].previousSibling)[0] == 'undefined') {
                                HighlightGridRow(0, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                moveCellUpandDown(gridArrow, 0, selectedGridCell, 'Up', gridgroups);
                                if (gridgroups == 0) {
                                    localStorageService.add("cellIndex", selectedGridCell);
                                    localStorageService.add("rowIndex", 0);
                                }
                            }
                            else {
                                HighlightGridRow(selectedGridRow + 1, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                moveCellUpandDown(gridArrow, selectedGridRow + 1, selectedGridCell, 'Up', gridgroups);
                                if (gridgroups == 0) {
                                    localStorageService.add("cellIndex", selectedGridCell);
                                    localStorageService.add("rowIndex", selectedGridRow + 1);
                                }
                            }
                            return;
                        }
                    }

                    if (typeof $(gridArrow.current().closest('tr')["0"].previousSibling)[0] == 'undefined')
                        HighlightGridRow(0, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                    else
                        HighlightGridRow(selectedGridRow + 1, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                    gridArrow.closeCell();
                }
                else {
                    selectedGridRow = 0;
                    HighlightGridRow(selectedGridRow, 'Up', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                }
                if (gridgroups == 0) {
                    localStorageService.add("cellIndex", selectedGridCell);
                    localStorageService.add("rowIndex", selectedGridRow + 1);
                }
                //}
            }
            if (e.keyCode === 40) {
                e.keyCode = 0;
                selectedGridRow = gridArrow.current().closest('tr')[0].rowIndex;
                if (selectedGridRow < gridArrow.table[0].rows.length - 1) {
                    if (selectedGridCell === (gridCCcell + gridgroups) && gridArrow.current().find('input').val() != undefined) {
                        if (gridArrow.current().find('input').val() == "") {
                            HighlightGridRow(selectedGridRow, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Down', gridgroups);
                            return;
                        }
                        $scope.addCompcode($(gridArrow.current()).find('input').attr('invoiceid'));
                        if ($scope.ShowComplianceErrorMsg == true) { return; }
                        else {
                            HighlightGridRow(selectedGridRow, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Down', gridgroups);
                            if (gridgroups == 0) {
                                localStorageService.add("cellIndex", selectedGridCell);
                                localStorageService.add("rowIndex", selectedGridRow + 1);
                            }
                            return;
                        }

                    }

                    if (selectedGridCell === (gridTCcell + gridgroups) && gridArrow.current().find('input').val() != undefined) {
                        if (gridArrow.current().find('input').val() == "") {
                            HighlightGridRow(selectedGridRow, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Down', gridgroups);
                            return;
                        }
                        $scope.addTrackcode($(gridArrow.current()).find('input').attr('invoiceid'));
                        if ($scope.istrackcodesuccess == false) { return; }
                        else {
                            HighlightGridRow(selectedGridRow, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Down', gridgroups);
                            if (gridgroups == 0) {
                                localStorageService.add("cellIndex", selectedGridCell);
                                localStorageService.add("rowIndex", selectedGridRow + 1);
                            }
                            return;
                        }

                    }

                    if ((selectedGridCell === (gridRatecell + gridgroups) || selectedGridCell === (gridUnitcell + gridgroups))) {
                        if (gridArrow.current().find('input').val() != undefined) {
                            if ($scope.PhaseCode !== "IRE") {
                                AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? gridArrow.current().find('input').val() : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalRate : SelectedLineItem.AuditedRate);
                                AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? gridArrow.current().find('input').val() : ($scope.PhaseCode == "RES" ? SelectedLineItem.FinalUnits : SelectedLineItem.AuditedUnits);
                                if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                                    return;
                                } else {// down arrow will move the focus on downward cell of gid
                                    FillLineItemObjectForUpdate("LineItem", AuditedRate, AuditedUnits);
                                    $scope.SavePanelLineDetails("LineItemOnly", null, null);
                                }
                            }
                            else {
                                AuditedRate = selectedGridCell === (gridRatecell + gridgroups) ? gridArrow.current().find('input').val() : SelectedLineItem.ReconRate;
                                AuditedUnits = selectedGridCell === (gridUnitcell + gridgroups) ? gridArrow.current().find('input').val() : SelectedLineItem.ReconUnits;
                                if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                                    return;
                                } else {// down arrow will move the focus on downward cell of gid
                                    $scope.SavePanelLineDetails("LineItemOnly", AuditedRate, AuditedUnits);
                                }
                            }
                            if ($scope.isSave == false) {
                                return;
                            }
                            else {
                                moveCellUpandDown(gridArrow, selectedGridRow, selectedGridCell, 'Down', gridgroups);
                                HighlightGridRow(selectedGridRow, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                if (gridgroups == 0) {
                                    localStorageService.add("cellIndex", selectedGridCell);
                                    localStorageService.add("rowIndex", selectedGridRow + 1);
                                }
                                return;
                            }
                        }
                        else {
                            moveCellUpandDown(gridArrow, selectedGridRow - 1, selectedGridCell, 'Down', gridgroups);
                            HighlightGridRow(selectedGridRow - 1, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                            if (gridgroups == 0) {
                                localStorageService.add("cellIndex", selectedGridCell);
                                localStorageService.add("rowIndex", selectedGridRow);
                            }
                            return;
                        }
                    }

                }
                if (selectedGridRow < gridArrow.table[0].rows.length - 1) {//code run till number of rows exist.
                    gridArrow.closeCell();
                    HighlightGridRow(selectedGridRow - 1, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                    if (gridgroups == 0) {
                        localStorageService.add("cellIndex", selectedGridCell);
                        localStorageService.add("rowIndex", selectedGridRow);
                    }
                }
                else if (selectedGridRow == gridArrow.table[0].rows.length - 1) {
                    if (selectedGridCell === (gridCCcell + gridgroups) && gridArrow.current().find('input').val() != undefined && gridArrow.current().find('input').val() !== "") {
                        $scope.addCompcode($(gridArrow.current()).find('input').attr('invoiceid'));
                    }
                    HighlightGridRow(selectedGridRow - 1, 'Down', selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                }
                //}
            }
            return;
        }
        if (e.keyCode === kendo.keys.ENTER) {

            var selectedGridCell = grid.current().index();
            if ($scope.expandedRow != null && $('#compcode').val() != undefined) {
                $scope.PanelLineItemGrid.collapseRow($scope.expandedRow);
            }
            if ($scope.expandedRow != null && $('#Trackcode').val() != undefined) {
                $scope.PanelLineItemGrid.collapseRow($scope.expandedRow);
            }
            if (selectedGridCell === (gridTKcell + gridgroups)) {
                grid.current().find('.link').click();
            }
            if (selectedGridCell === (gridNarrativecell + gridgroups)) {
                grid.current().find('.k-link').click();
            }

            if ((selectedGridCell === (gridRatecell + gridgroups) || selectedGridCell === (gridUnitcell + gridgroups)) && grid.current().find('input').val() != 'undefined') {
                if ((grid.current().find('input')[0] !== undefined && !grid.editable.validatable.validate())) {
                    return;
                } else {
                    if ($scope.isSave == true) {
                        grid.closeCell();
                        $scope.EnterKey = true;
                        selectedGridRow = grid.current().closest('tr')[0].rowIndex;
                        if (selectedGridCell === (gridRatecell + gridgroups)) {
                            grid.editCell(grid.tbody.find("tr").eq(selectedGridRow).find("td").eq(gridRatecell + gridgroups));
                        }
                        if (selectedGridCell === (gridUnitcell + gridgroups)) {
                            grid.editCell(grid.tbody.find("tr").eq(selectedGridRow).find("td").eq(gridUnitcell + gridgroups));
                        }
                        return;
                    }
                }
            }
        }

        var inputkeycode = String.fromCharCode(event.keyCode);
        if (e.keyCode === kendo.keys.BACKSPACE || e.keyCode === kendo.keys.DELETE || (/[a-zA-Z0-9-_ ]/.test(inputkeycode))) {
            if ($('#compcode').val() != undefined) {
                $scope.ShowComplianceErrorMsg = false;
                $scope.ShowDuplicateErrorMsg = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
            if ($('#Trackcode').val() != undefined) {
                $scope.ShowComplianceErrorMsg = false;
                $scope.ShowDuplicateErrorMsg = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }

    };

    function moveCellUpandDown(gridArrow, selectedGridRow, column, Direction, gridgroups) {
        if (gridgroups == 0) {
            gridArrow.closeCell();
            if (selectedGridRow < gridArrow.table[0].rows.length - 1) {
                if (Direction === 'Down') {
                    gridArrow.editCell(gridArrow.tbody.find("tr").eq(selectedGridRow + 1).find("td").eq(column));
                } else {
                    gridArrow.editCell(gridArrow.tbody.find("tr").eq(selectedGridRow).find("td").eq(column));
                }
            }
            else {
                gridArrow.editCell(gridArrow.tbody.find("tr").eq(Direction == 'Down' ? 0 : gridArrow.table[0].rows.length - 1).find("td").eq(column));
            }
        }
    }
    $scope.cdb = function (e) {
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        //setTimeout(function () {
        var row = $(grid.current().closest('tr')[0])[0];
        $compile(row)($scope);
    };

    function HighlightGridRow(GridRow, Direction, selectedGridCell, gridgroups, gridRatecell, gridUnitcell) {
        var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
        localStorageService.add("HighlightDirection", null);
        var models = mygrid.dataSource.view();
        var model = models[GridRow + 1];
        var RowUid;
        var row;

        if (gridgroups == 0) {
            models = mygrid.dataSource.view();
            model = models[GridRow + 1];
            if (models.length > 0) {
                if (GridRow < models.length - 1) {
                    if (Direction == 'Down')
                        model = models[GridRow + 1];
                    else
                        model = models[GridRow];
                }
                else {
                    if (Direction == 'Down')
                        model = models[0];
                    else
                        model = models[models.length - 1];
                }

                RowUid = model.uid;
                row = mygrid.table.find("[data-uid=" + RowUid + "]");
                mygrid.select(row);
            }
        }
        else {

            var SelectedRowUId = mygrid.select()[0].dataset.uid;
            var groupedmodelitemscount = 0;
            localStorageService.add("cellIndex", selectedGridCell);
            RowUid = "";

            var selectedIndex = regularLines.findIndex(m => m.uid == SelectedRowUId);

            if (!changePageByKey && selectedIndex == 0 && Direction == "Up") {
                changePageByKey = true;
                if ($scope.currentPageVal == 1) {
                    bootbox.dialog({
                        message: "Start of Line Items",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Ok: {
                                label: CommonLabels.Ok,
                                callback: function () {
                                    setTimeout(function () {
                                        changePageByKey = false;
                                        selectRowAndCell(SelectedRowUId, selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                    });
                                }
                            }
                        }
                    });
                    return;

                } else {
                    localStorageService.add("HighlightDirection", Direction);
                    $("#PageVal").data("kendoDropDownList").value($scope.currentPageVal - 1);
                    $("#PageVal").data("kendoDropDownList").trigger("change");
                }
            }
            else if (!changePageByKey && (selectedIndex + 1 == regularLines.length) && (Direction == "Down")) {
                changePageByKey = true;
                if ($scope.currentPageVal == $scope.maxPageNumber) {
                    bootbox.dialog({
                        message: "End of Line Items",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Ok: {
                                label: CommonLabels.Ok,
                                callback: function () {
                                    setTimeout(function () {
                                        changePageByKey = false;
                                        selectRowAndCell(SelectedRowUId, selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
                                    });
                                }
                            }
                        }
                    });
                    return;
                }
                localStorageService.add("HighlightDirection", Direction);
                $("#PageVal").data("kendoDropDownList").value($scope.currentPageVal + 1);
                $("#PageVal").data("kendoDropDownList").trigger("change");

            }
            else if (!changePageByKey) {

                changePageByKey = false;
                if (Direction == "Down")
                    RowUid = regularLines[selectedIndex + 1].uid;
                else
                    RowUid = regularLines[selectedIndex - 1].uid;
            }

            selectRowAndCell(RowUid, selectedGridCell, gridgroups, gridRatecell, gridUnitcell);
        }
    }

    function selectRowAndCell(RowUid, selectedGridCell, gridgroups, gridRatecell, gridUnitcell) {
        var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
        var row = mygrid.table.find("[data-uid=" + RowUid + "]");
        mygrid.select(row);
        var rowIndex = mygrid.select().index();
        localStorageService.add("cellIndex", selectedGridCell);
        localStorageService.add("rowIndex", rowIndex);
        if (selectedGridCell !== (17 + gridgroups) && selectedGridCell !== (30 + gridgroups) && selectedGridCell !== (gridRatecell + gridgroups) && selectedGridCell !== (gridUnitcell + gridgroups)) {
            mygrid.editCell(mygrid.tbody.find("tr").eq(rowIndex).find("td").eq(selectedGridCell));
            mygrid.closeCell();
            var currentselectedtd = $(mygrid.current().closest('tr')[0]).find('td:eq(' + selectedGridCell + ')');
            mygrid.current(currentselectedtd);
            $(mygrid.tbody.find("tr").eq(rowIndex).find("td").eq(11)).closest("table").focus();
        }
        else {
            mygrid.editCell(mygrid.tbody.find("tr").eq(rowIndex).find("td").eq(selectedGridCell));
        }
    }

    $scope.ValidReconAmount = function (ReconRate, ReconUnit) {
        ReconRate = isNaN(ReconRate) == true ? ReconRate.replace(',', '') : ReconRate;
        var isValidReconAmount = true;
        $.ajax({
            url: CheckValidReconAmount,
            data: {
                InvoiceId: SelectedLineItem.InvoiceId,
                Liseq: SelectedLineItem.LiSeq,
                BlockSeq: SelectedLineItem.BlockSeq,
                ReconRate: ReconRate,
                ReconUnit: ReconUnit
            },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result == "Good")
                    isValidReconAmount = true;
                else
                    isValidReconAmount = false;
            }
        });

        return isValidReconAmount;
    }

    $scope.PanelLineItemGridOptions.detailCollapse = function (e) {
        if ($scope.isRefresh == true) {
            //$scope.RefreshGrid();
            $scope.GetOneLineItemAPI();
            $scope.isRefresh = false;
        }
    };
    $scope.PanelLineItemGridOptions.detailExpand = function (e) {
        $scope.isRefresh = false;
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.PanelLineItemGrid.collapseRow($scope.expandedRow);
        }
        $scope.expandedRow = e.masterRow;
        var SelectedLineItem = e.sender.dataItem(e.masterRow);


        if (SelectedLineItem.ReviewedInd !== "undefined" && SelectedLineItem.ReviewedInd === "N") {
            RedrawGridRowForReview(SelectedLineItem);
            $.ajax({
                url: updateLineItemReviewInd,
                data: {
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    invoiceId: SelectedLineItem.InvoiceId,
                    liSeq: SelectedLineItem.LiSeq,
                    blockSeq: SelectedLineItem.BlockSeq
                },
                dataType: "json",
                async: true,
                success: function (result) {
                    $scope.isRefresh = true;
                }
            });
        }

        $scope.FromDetailExpand = true;
        var rix = $("tr.k-master-row").index(e.masterRow[0]);
        var cidx = 0;
        localStorageService.add("cellIndex", cidx);
        localStorageService.add("rowIndex", rix);

        var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
        var models = mygrid.dataSource.data();
        var model = models[rix];
        var RowUid = model.uid;
        var row = mygrid.table.find("[data-uid=" + RowUid + "]");
        mygrid.select(row);
        $scope.FromDetailExpand = false;
        if (rix != null) {
            $(mygrid.tbody.find("tr").eq(rix).find("td").eq(cidx)).closest("table").focus();
        }

    };

    $scope.PanelLineItemGridOptions.detailInit = function (e) {
        e.preventDefault();
        $scope.tabStripOff = e.detailRow.find(".tab-details").data("kendoTabStrip");
        $scope.tabStripOff.bind("select", $scope.onTabSelectOff);
        $scope.getLIdetails = e.data;
        $scope.lineItemsComplianceCodes = e.data.ComplianceCodes;
        $scope.selectedLI(e.data, null);
        SelectedLineItem = e.data;
        SelectedLineItemNotice == e.data;

        var notecount = 0;
        if (e.data.CodingNotes !== "") {
            notecount++;
        }
        if (e.data.ExternalNotes !== "") {
            notecount++;
        }

        if (e.data.IntakeNotes !== "") {
            notecount++;
        }

        if (e.data.InvoiceNotes.indexOf('Reconsideration Appeal Notes') != -1 && e.data.InvoiceNotes.indexOf('Reconsideration Appeal Notes : None') == -1) {
            notecount++;
        }

        $scope.notecount = notecount;
        //$('#btnNotes111').removeClass('light').addClass('light');

        if (SelectedLineItem.HasHistory == "Y")
            $scope.DisableHasHistoryBtn = false;
        else
            $scope.DisableHasHistoryBtn = true;
        if (SelectedLineItem.ReductionTypeCd === "xxx" || SelectedLineItem.ReductionTypeCd === "zzz" || SelectedLineItem.ReductionTypeCd === "RGB" || SelectedLineItem.ReductionTypeCd === " ") {
            $scope.DisableAuditedUnits = true;
            $scope.DisableAuditedRate = true;
        }
        else {
            $scope.DisableAuditedUnits = false;
            $scope.DisableAuditedRate = false;
        }
        var dataSourceLineItem = new kendo.data.DataSource({
            transport: {
                read: function (e) {
                    e.success($scope.getLIdetails);
                }
            },
            schema: {
                model: {
                    id: "CompCode",
                    fields: {
                        Index: {
                            type: "number",
                            editable: false
                        },
                        Date: {
                            type: "string",
                            editable: false
                        },
                        Timekeeper: {
                            type: "string",
                            editable: false
                        },
                        Narrative: {
                            type: "string",
                            editable: false
                        },
                        CompCode: {
                            type: "string"
                        },
                        lstCompCodes: {
                        },
                        LiSeq: {
                            type: "number",
                            editable: false
                        },
                        Rate: {
                            type: "number",
                            editable: false
                        },
                        Units: {
                            type: "number",
                            editable: false
                        },
                        Amount: {
                            type: "number",
                            editable: false
                        },
                        AuditedRate: {
                            type: "number"
                        },
                        AuditedUnits: {
                            type: "number"
                        },
                        AuditedAmount: {
                            type: "number",
                            editable: false
                        },
                        FinalRate: {
                            type: "number",
                            editable: false
                        },
                        FinalUnits: {
                            type: "number",
                            editable: false
                        },
                        FinalAmount: {
                            type: "number",
                            editable: false
                        },
                        ReconRate: {
                            type: "number",
                            editable: false
                        },
                        ReconUnits: {
                            type: "number",
                            editable: false
                        },
                        ReconAmount: {
                            type: "number",
                            editable: false
                        },
                        TrackCode: {
                            type: "string"
                        },
                        MatterId: {
                            type: "string",
                            editable: false
                        },
                        TypeCode: {
                            type: "string",
                            editable: false
                        },
                        InvoiceId: {
                            type: "string",
                            editable: false
                        },
                        lstTrackCodes: {
                        }
                    }
                }
            }
        });


        $scope.listViewLIInfo = e.detailRow.find(".lineItem-details").data("kendoListView");

        $scope.listViewLIInfo.setDataSource(dataSourceLineItem);

        $scope.btnSaveDisable = false;
        if ($scope.PhaseCode === "IRE" || $scope.getLIdetails.CurrentMileStone === "FIN") {
            $scope.btnUnblockDisable = true;
            document.getElementById('lstCompCodes').setAttribute('disabled', 'disabled');
            document.getElementById('lstCompCodes').setAttribute('class', 'form-control');
            if ($scope.PhaseCode === "IRE") {
                document.getElementById('lstTrackCodes').setAttribute('disabled', 'disabled');
                document.getElementById('lstTrackCodes').setAttribute('class', 'form-control');
            }
            $scope.btnCCAddDisable = true;
            if ($scope.getLIdetails.CurrentMileStone === "FIN")
                $scope.btnSaveDisable = true;
        }
        else {
            $scope.btnUnblockDisable = false;
            $scope.btnCCAddDisable = false;
        }

        $.ajax({
            url: getComplianceCodesForViewAPI,
            data: {
                iEnvId: profileData.EnvId,
                invoiceId: $scope.InvId,
                lineItemType: SelectedLineItem.TypeCode,
                phase: $scope.PhaseCode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                result = $scope.GetLineItemsComplianceCodes(result, $scope.lineItemsComplianceCodes);
                $scope.compDataSource = result;
                localStorageService.add("compcodeDatasource", result);
            }
        });

        var SelectedCCValue = [];

        if ($scope.compDataSource.length > 0) {
            $scope.DisableFinalUnit = false;
            $scope.DisableFinalRate = false;
        }
        else {
            $scope.DisableFinalUnit = true;
            $scope.DisableFinalRate = true;
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        $.each($scope.getLIdetails.lstCompCodes, function (index, item) {
            $.grep($scope.compDataSource, function (obj) {
                if (obj.ComplianceCd === item.ComplianceCd) {
                    obj.Phase = item.Phase;
                    obj.PrimaryInd = item.PrimaryInd;
                    if (item.PrimaryInd === "Y") {
                        $scope.PrimaryInd = item.ComplianceCd;
                    }
                    SelectedCCValue.push(obj);
                }
            });
        });

        function onCCMultiSelectClose(e) {
            var SelectedCCVals = $("#lstCompCodes").data("kendoMultiSelect").value();
            if (SelectedCCVals.length > 0) {
                $scope.DisableFinalUnit = false;
                $scope.DisableFinalRate = false;
            }
            else {
                $scope.DisableFinalUnit = true;
                $scope.DisableFinalRate = true;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            SelectedCCValue = [];
            SelectedCCValue = $scope.GetSelectedCCVals(SelectedCCVals, $scope.compDataSource);

            $scope.compCodeGrid.dataSource.read();
            $scope.compCodeGrid.dataSource.page(1);

            $("[name='PrimaryInd']").unbind("change");
            $("[name='PrimaryInd']").bind("change", $scope.CCRadioButtonChanged);
        }

        $scope.selectedCompDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success(SelectedCCValue);
                    if (SelectedCCValue.length > 0) {
                        $scope.DisableFinalUnit = false;
                        $scope.DisableFinalRate = false;
                    }
                    else {
                        $scope.DisableFinalUnit = true;
                        $scope.DisableFinalRate = true;
                    }
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            }
        });

        $scope.compCodeGrid = e.detailRow.find(".CompCodeGrid").data("kendoGrid");
        $scope.LineItemCCAdd = function () {
            var SelectedCCVals = $("#lstCompCodes").data("kendoMultiSelect").value();
            if (SelectedCCVals.length > 0) {
                $scope.DisableFinalUnit = false;
                $scope.DisableFinalRate = false;
            }
            else {
                $scope.DisableFinalUnit = true;
                $scope.DisableFinalRate = true;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            SelectedCCValue = [];
            SelectedCCValue = $scope.GetSelectedCCVals(SelectedCCVals, $scope.compDataSource);
            $scope.compCodeGrid.dataSource.read();
            $scope.compCodeGrid.dataSource.page(1);

            $("[name='PrimaryInd']").unbind("change");
            $("[name='PrimaryInd']").bind("change", $scope.CCRadioButtonChanged);
        }

        $scope.compCodeGrid.setDataSource($scope.selectedCompDataSource);

        $scope.ComplianceCodes = $scope.getLIdetails.lstCompCodes
        e.detailRow.find("#lstCompCodes").kendoMultiSelect({
            dataTextField: "ComplianceAndReTypeCd",
            dataValueField: "ComplianceCd",
            autobind: false,
            itemTemplate: kendo.template($('#complianceItemtemplate').html()),
            autoClose: false,
            dataSource: $scope.compDataSource,
            close: onCCMultiSelectClose,
            value: SelectedCCValue,
            deselect: function (e) {
                var dataItem = e.dataItem;
                var view = $scope.compCodeGrid.dataSource.view();
                var rows = $.grep(view, function (item) {
                    return item.ComplianceCd === dataItem.ComplianceCd;
                }).map(function (item) {
                    return $scope.compCodeGrid.tbody.find("[data-uid=" + item.uid + "]");
                });

                var gridDataItem = $scope.compCodeGrid.dataItem(rows[0]);
                $scope.compCodeGrid.dataSource.remove(gridDataItem);
                var ccCount = $scope.compCodeGrid.dataSource.view().length;
                if (ccCount > 0) {
                    $scope.DisableFinalUnit = false;
                    $scope.DisableFinalRate = false;
                }
                else {
                    $scope.DisableFinalUnit = true;
                    $scope.DisableFinalRate = true;
                }
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            },
            open: function (e) {
                if ($scope.PhaseCode != null && $scope.PhaseCode == 'RES') {
                    this.dataSource.filter([{
                        field: "ReductionType", operator: "neq", value: "FR"
                    }]);
                }
            }

        });

        $scope.GetTrackCodes();

        var SelectedTCValue = [];
        $.each($scope.getLIdetails.lstTrackCodes, function (index, item) {
            $.grep($scope.tackCodeDataSource, function (obj) {
                if (obj.TrackCd === item.TrackCd) {
                    SelectedTCValue.push(obj);
                }
            });
        });

        e.detailRow.find("#lstTrackCodes").kendoMultiSelect({
            dataTextField: "TrackCodeAndDesc",
            dataValueField: "TrackCd",
            autobind: false,
            headerTemplate: kendo.template($('#trackCodeHeaderTemplate').html()),
            itemTemplate: kendo.template($('#trackCodeItemTemplate').html()),
            autoClose: false,
            dataSource: $scope.tackCodeDataSource,
            close: onTCMultiSelectClose,
            value: SelectedTCValue,
            deselect: function (e) {
                var dataItem = e.dataItem;
                var view = $scope.trackCodeGrid.dataSource.view();
                var rows = $.grep(view, function (item) {
                    return item.TrackCd === dataItem.TrackCd;
                }).map(function (item) {
                    return $scope.trackCodeGrid.tbody.find("[data-uid=" + item.uid + "]");
                });

                var gridDataItem = $scope.trackCodeGrid.dataItem(rows[0]);
                $scope.trackCodeGrid.dataSource.remove(gridDataItem);
            }
        });

        function onTCMultiSelectClose(e) {
            var SelectedTCVals = $("#lstTrackCodes").data("kendoMultiSelect").value();
            SelectedTCValue = [];
            $.each(SelectedTCVals, function (index, item) {
                $.grep($scope.tackCodeDataSource, function (obj) {
                    if (obj.TrackCd === item) {
                        SelectedTCValue.push(obj);
                    }
                });
            });
            $scope.trackCodeGrid.dataSource.read();
            $scope.trackCodeGrid.dataSource.page(1);
        }

        $scope.selectedTCDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success(SelectedTCValue);
                }
            }
        });

        $scope.trackCodeGrid = e.detailRow.find(".TrackCodeGrid").data("kendoGrid");

        $scope.LineItemTCAdd = function () {
            var SelectedTCVals = $("#lstTrackCodes").data("kendoMultiSelect").value();
            SelectedTCValue = [];
            $.each(SelectedTCVals, function (index, item) {
                $.grep($scope.tackCodeDataSource, function (obj) {
                    if (obj.TrackCd === item) {
                        SelectedTCValue.push(obj);
                    }
                });
            });
            $scope.trackCodeGrid.dataSource.read();
            $scope.trackCodeGrid.dataSource.page(1);
        }

        $("[name='PrimaryInd']").unbind("change");
        $("[name='PrimaryInd']").bind("change", $scope.CCRadioButtonChanged);

        $scope.trackCodeGrid.setDataSource($scope.selectedTCDataSource);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.PanelLineItemGridOptions.editable = {
        mode: "incell", confirmation: false
    };
    $scope.PanelLineItemGridOptions.selectable = true;

    function RedrawGridRowForReview(selectedLineData) {
        selectedLineData.ReviewedInd = "Y";
        var grid = $("#PanelLineItemGrid");
        var row = grid.data("kendoGrid").tbody.find("tr[data-uid='" + selectedLineData.uid + "']");
        if (row != undefined && row.length > 0) {

            kendoFastReDrawRow(grid.getKendoGrid(), row);
            $compile(row)($scope);
        }
    }

    $scope.PanelLineItemGridOptions.change = function (e) {
        SelectedLineItem = this.dataItem(this.select());
        SelectedLineItemNotice = this.dataItem(this.select());

        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        if (!$scope.FromDetailExpand && grid.current()) {
            var selectedGridCell = grid.current().index();
            var rowInd = $(grid.current().closest('tr')[0])[0].rowIndex;

            localStorageService.add("cellIndex", selectedGridCell);
            localStorageService.add("rowIndex", rowInd);


            if (SelectedLineItem !== null && SelectedLineItem.ReviewedInd !== "undefined" && SelectedLineItem.ReviewedInd === "N") {
                RedrawGridRowForReview(SelectedLineItem);
                $.ajax({
                    url: updateLineItemReviewInd,
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        invoiceId: SelectedLineItem.InvoiceId,
                        liSeq: SelectedLineItem.LiSeq,
                        blockSeq: SelectedLineItem.BlockSeq
                    },

                    dataType: "json",
                    async: true,
                    success: function (result) {
                        //if ($scope.isUnblock !== true) {
                        //    //$scope.RefreshGrid();
                        //    var gridElement = $("#PanelLineItemGrid");
                        //    kendo.ui.progress(gridElement, true);
                        //    $scope.GetOneLineItemAPI();
                        //}

                        //if ($scope.isUnblock == true) {
                        //    $scope.isUnblock = false;
                        //    $scope.isRefresh = true;
                        //}
                    }
                });
            }
        }
        $scope.CheckGridRows();
        $scope.FromDetailExpand = false;
    }

    $scope.PanelLineItemGridOptions.excelExport = function (e) {
        var rows = e.workbook.sheets[0].rows;
        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];

            for (var ci = 0; ci < row.cells.length; ci++) {
                var cell = row.cells[ci];
                if ((cell.value) && (cell.value.length > 1)) {
                    if (cell.value.indexOf('span') != -1) {
                        // Use jQuery.fn.text to remove the HTML and get only the text
                        cell.value = $(cell.value).text();
                        // Set the alignment
                        cell.hAlign = "right";
                    }
                }
            }
        }
    }
    $scope.excelCustom = function (e) {
        e.preventDefault();
        e.stopPropagation();
        var contextMenu = $("#context-menu1").data("kendoContextMenu");
        var grid = $("#PanelLineItemGrid").data("kendoGrid");

        if (grid !== null) {
            if (grid.dataSource.total() > grid._data.length) {
                $("#context-menu1").find(".lssExcelAll").parent().show();
            } else {
                $("#context-menu1").find(".lssExcelAll").parent().hide();
            }
        }
        contextMenu.open(e.target.offsetLeft - 80, e.target.offsetTop + 28);
        contextMenu.element[0].parentElement.style.zIndex = contextMenu.element[0].parentElement.style.zIndex + 1;
    }
    $('#context-menu1').unbind('click');
    $('#context-menu1').bind('click', function (event) {
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        if (event.target.firstChild.classList[0] === "k-i-excel") return false;
        var gridElement = $("#PanelLineItemGrid");
        if (grid.dataSource.data().length > 0) {
            switch (event.target.firstChild.classList[0]) {
                case 'lssExcelCurrent':
                    commonLssService.SetExportOptions(grid, "excel", false);
                    $scope.IsExcellCurrenTPage = true;
                    grid.options["excel"].fileName = 'LSS Panel Line Item Grid Export.xlsx';
                    grid.saveAsExcel();
                    $("#context-menu1").data("kendoContextMenu").close();
                    break;
                case 'lssExcelAll':
                    bootbox.dialog({
                        message: CommonLabels.LargedataMsg,
                        title: CommonLabels.Lss,
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    kendo.ui.progress(gridElement, true);
                                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                        $scope.$apply();
                                    }
                                    $scope.IsExcellAlTrue = true;
                                    commonLssService.SetExportOptions(grid, "excel", true);
                                    grid.options["excel"].fileName = 'LSS Panel Line Item Grid Export.xlsx';
                                    grid.saveAsExcel();
                                }
                            },
                            No: {
                                label: CommonLabels.No
                            }
                        }
                    });
                    $("#context-menu1").data("kendoContextMenu").close()
                    break;
            }
        }
    });

    $scope.PanelLineItemGridOptions.edit = function (e) {
        var grid = this;
        var reverseCount = grid.dataSource.group().length == 0 ? 1 : grid.dataSource.group().length + 1;
        var fieldName = grid.columns[e.container.index() - reverseCount].field;

        if (!(e.model.CurrentMileStone === "FIN" || e.model.CurrentMileStone === "IRE" || e.model.CurrentMileStone === "RCO")) {
            if (fieldName === 'CompCode')
                $('#compcode').val('');
            if (fieldName === 'TrackCode')
                $("#Trackcode").val('');
        }

        if (e.model.ReductionTypeCd === "xxx" || e.model.ReductionTypeCd === "zzz" || e.model.ReductionTypeCd === "RGB" || e.model.ReductionTypeCd === " ") {
            // disabling rate for line item which don't have compliance code.
            if (fieldName === "ReconRate" || fieldName === "ReconUnits" || fieldName === "FinalRate" || fieldName === "AuditedRate" || fieldName === "FinalUnits" || fieldName === "AuditedUnits") {
                $('#PanelLineItemGrid').data("kendoGrid").closeCell();
            }
        }
        $(e.container["0"]).closest('table').focus();
        grid.current($(e.container["0"]));
        $(e.container["0"]).find('input').select()
        $('input[type=text]').bind("focus", function () {
            var input = $(this);
            clearTimeout(input.data("selectTimeId")); //stop started time out if any
            var selectTimeId = setTimeout(function () {
                input.select();
            });
            input.data("selectTimeId", selectTimeId);
        }).blur(function (e) {
            clearTimeout($(this).data("selectTimeId")); //stop started timeout
        });

        if (e.model.Timekeeper === "FLATRED") {
            $('#PanelLineItemGrid').data("kendoGrid").closeCell();
        }

        if (fieldName === "CompCode" || fieldName === "FinalRate" || fieldName === "AuditedRate" || fieldName === "FinalUnits" || fieldName === "AuditedUnits") {
            if (e.model.CurrentMileStone === "FIN" || e.model.CurrentMileStone === "IRE" || e.model.CurrentMileStone === "RCO") {
                $('#PanelLineItemGrid').data("kendoGrid").closeCell();
            }
            else {
                if ($scope.CheckForPendingLock(e.model)) {
                    $('#PanelLineItemGrid').data("kendoGrid").closeCell();
                }
            }
        }
        SelectedLineItem = e.model;
        SelectedLineItemNotice = e.model;

        if (localStorageService.get('tab') == null) {
            localStorageService.remove('rowIndex');
            localStorageService.remove('cellIndex');
        }
        localStorageService.add("cellIndex", $(e.container["0"])["0"].cellIndex);
        localStorageService.add("rowIndex", $(e.container["0"]).closest('tr')[0].rowIndex);


    }
    $scope.PanelLineItemGridOptions.save = function (e) {
        var AuditedRate;
        var AuditedUnits;
        if ($scope.PhaseCode !== "IRE") {
            if ($scope.PhaseCode === "RES") {
                AuditedRate = e.values.FinalRate !== undefined ? e.values.FinalRate : SelectedLineItem.FinalRate;
                AuditedUnits = e.values.FinalUnits !== undefined ? e.values.FinalUnits : SelectedLineItem.FinalUnits;
            }
            else {
                AuditedRate = e.values.AuditedRate !== undefined ? e.values.AuditedRate : SelectedLineItem.AuditedRate;
                AuditedUnits = e.values.AuditedUnits !== undefined ? e.values.AuditedUnits : SelectedLineItem.AuditedUnits;
            }
            if (e.values.AuditedRate !== undefined || e.values.AuditedUnits !== undefined || e.values.FinalRate !== undefined || e.values.FinalUnits !== undefined) {
                FillLineItemObjectForUpdate("LineItem", AuditedRate, AuditedUnits);
                $scope.SavePanelLineDetails("LineItemOnly", null, null);
            }
        }
        else {
            AuditedRate = e.values.ReconRate !== undefined ? e.values.ReconRate : SelectedLineItem.ReconRate;
            AuditedUnits = e.values.ReconUnits !== undefined ? e.values.ReconUnits : SelectedLineItem.ReconUnits;
            if (e.values.ReconRate !== undefined || e.values.ReconUnits !== undefined) {
                $scope.SavePanelLineDetails("LineItemOnly", AuditedRate, AuditedUnits);
            }
        }
    }

    $scope.GetTrackCodes = function (e) {
        if ($scope.InvId == undefined)
            $scope.InvId = localStorageService.get("AddTrackInvoiceId");
        $.ajax({
            url: getTrackCodeAPI,
            data: {
                envId: profileData.EnvId,
                invoiceIds: $scope.InvId
            },

            dataType: "json",
            async: false,
            success: function (result) {
                $scope.trackcodeDatasource = result;
                $scope.tackCodeDataSource = result;
                localStorageService.add("trackcodeDatasource", result);
            }
        });
    }

    $scope.SavePanelLineDetails = function (Parent, ReconRate, ReconUnits) {
        var gridElement = $("#PanelLineItemGrid");
        kendo.ui.progress(gridElement, true);
        $scope.isSave = false;

        if (SelectedLineItem.ReviewedInd !== "undefined" && SelectedLineItem.ReviewedInd === "N") {
            RedrawGridRowForReview(SelectedLineItem);
            $.ajax({
                url: updateLineItemReviewInd,
                data: {
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    invoiceId: SelectedLineItem.InvoiceId,
                    liSeq: SelectedLineItem.LiSeq,
                    blockSeq: SelectedLineItem.BlockSeq
                },

                dataType: "json",
                async: true,
                success: function (result) {
                }
            });
        }

        if ($scope.PhaseCode !== "IRE") {
            if (Parent == "ComplianceCodes" || Parent == "TrackCodes" || Parent == "LineItemOnly") {
                var x = $scope.GetSearchData();
                x.IsSingleRowRefresh = "Y";
                x.iInvoiceId = SelectedLineItem.Id;
                x.isUnblock = "N";
                x.endRec = 50 * (($scope.currentPageVal || 1) - 1);
                x.pageSize = 50;
                $.ajax({
                    url: UpdatePanelineitemInfoForCCTCAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        EmployeeId: profileData.EmployeeId,
                        objLineItemUpdateInfo: JSON.stringify($scope.LineItemInfoObj),
                        UpdateObject: Parent,
                        component: $scope.PhaseCode,
                        objLineItemGetInfo: JSON.stringify(x)
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        if (Parent == "ComplianceCodes" || Parent == "TrackCodes") {
                            $scope.FilterSearchActualValues();
                            $scope.clearValuesForFilter(Parent, $scope.LineItemInfoObj);
                            $scope.GetMatterLevelComplianceData();
                        }
                        $scope.GetOneLineItemAPI(null, result);
                        $scope.isSave = true;
                    },
                    error: function (result) {
                        console.log(result.responseText);
                        kendo.ui.progress(gridElement, false);
                    }
                });
            }
            else {
                $.ajax({
                    url: UpdatePanelineitemInfoAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        EmployeeId: profileData.EmployeeId,
                        objLineItemUpdateInfo: JSON.stringify($scope.LineItemInfoObj),
                        UpdateObject: Parent,
                        component: $scope.PhaseCode
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.FilterSearchActualValues();
                        $scope.clearValuesForFilter(Parent, $scope.LineItemInfoObj);
                        $scope.GetOneLineItemAPI();
                        $scope.isSave = true;
                    },
                    error: function (result) {
                        console.log(result.responseText);
                        kendo.ui.progress(gridElement, false);
                    }
                });
            }

        }
        else {
            if ($scope.isReconTCAllowed === "Y" && $scope.PhaseCode === "IRE" && Parent == "TrackCodes") {
                var x = $scope.GetSearchData();
                x.IsSingleRowRefresh = "Y";
                x.iInvoiceId = SelectedLineItem.Id;
                x.isUnblock = "N";
                x.endRec = 50 * (($scope.currentPageVal || 1) - 1);
                x.pageSize = 50;
                $.ajax({
                    url: UpdatePanelineitemInfoForCCTCAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        EmployeeId: profileData.EmployeeId,
                        objLineItemUpdateInfo: JSON.stringify($scope.LineItemInfoObj),
                        UpdateObject: Parent,
                        component: $scope.PhaseCode,
                        objLineItemGetInfo: JSON.stringify(x)
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        if (Parent == "TrackCodes") {
                            $scope.FilterSearchActualValues();
                            $scope.clearValuesForFilter(Parent, $scope.LineItemInfoObj);
                        }
                        $scope.GetOneLineItemAPI(null, result);
                        $scope.isSave = true;
                    },
                    error: function (result) {
                        console.log(result.responseText);
                        kendo.ui.progress(gridElement, false);
                    }
                });
            }

            $.ajax({
                url: updateLineItems_RCO,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    invoiceId: SelectedLineItem.InvoiceId,
                    liSeq: SelectedLineItem.LiSeq,
                    blockSeq: SelectedLineItem.BlockSeq,
                    reconRate: ReconRate,
                    reconUnits: ReconUnits,
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    $scope.GetOneLineItemAPI();
                    //$scope.RefreshGrid();
                    $scope.isSave = true;
                },
                error: function (result) {
                    console.log(result.responseText);
                    kendo.ui.progress(gridElement, false);
                }
            });

        }
    }
    $scope.CompCodeGridOptions = {
        scrollable: true,
        sortable: true,
        pageable: true,
        autoBind: true,
        selectable: true,
        columns: [
            //{ field: "ComplianceCd", title: "Del", width: 50 },
            {
                field: "Phase", title: "Ph", width: 50
            },
            {
                field: "ComplianceCd", title: $scope.Labels.InvHomCompGrdCode, width: 50
            },
            {
                field: "Description", title: $scope.Labels.InvHomCompGrdDesc, width: 199
            },
            {
                field: "ReductionType", title: $scope.Labels.InvHomCompGrdRedType, width: 50
            },
            {
                field: "PrimaryInd",
                template: ($scope.PhaseCode === "IRE" || $scope.PhaseCode === "FIN") ? "<input type=\"radio\" name=\"PrimaryInd\" data-item=\"#:ComplianceCd#\" value=\"Y\" #: PrimaryInd=='Y'?'checked':'' #  disabled />" : "<input type=\"radio\" name=\"PrimaryInd\" data-item=\"#:ComplianceCd#\" value=\"Y\" #: PrimaryInd=='Y'?'checked':'' # />",
                title: "Pr", width: 50
            }
        ]
    };

    $scope.CCRadioButtonChanged = function (event) {
        var complianceCode = event.target.attributes["data-item"].value;
        $scope.PrimaryInd = complianceCode;
    }

    //$scope.TrackCodeGridOptions = {
    //    scrollable: true,
    //    sortable: true,
    //    pageable: false,
    //    autoBind: true,
    //    selectable: true,
    //    columns: [
    //    {
    //        hidden: true, field: "TrackId", title: "Del", width: 99
    //    },
    //{
    //    field: "TrackCd", title: $scope.Labels.InvHomCompGrdCode, width: 99
    //},
    //{
    //    field: "TrackCdDesc", title: $scope.Labels.InvHomCompGrdDesc, width: 199
    //}
    //    ]
    //};

    $scope.clearValuesForFilter = function (Parent, obj) {
        var data = $scope.PanelLineItemGridOptions.dataSource.data();
        switch (Parent) {
            case 'ComplianceCodes':
                if ($scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D").length > 0) {
                    var counter = 0;
                    var counterRedType = 0;
                    for (var j = 0; j < data.length; j++) {
                        for (var k = 0; k < data[j].ComplianceCodes.length; k++) {
                            if (data[j].ComplianceCodes[k].Code == $scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D")[0].code && data[j].ComplianceCodes[k].PrimaryInd == 'Y') {
                                counter++;
                                break;
                            }
                        }
                    }

                    for (var j = 0; j < data.length; j++) {
                        for (var k = 0; k < data[j].ComplianceCodes.length; k++) {
                            if (data[j].ComplianceCodes[k].ReductionType == $scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D")[0].reductiontype && data[j].ComplianceCodes[k].PrimaryInd == 'Y') {
                                counterRedType++;
                                break;
                            }
                        }
                    }
                }
                if ($scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D").length > 0 && counter == 1)
                    $scope.searchLISelectedValues.ComplianceCodes = $scope.searchLISelectedValues.ComplianceCodes.filter(o => o != $scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D")[0].code);

                if ($scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D").length > 0 && counterRedType == 1)
                    $scope.searchLISelectedValues.ReductionTypes = $scope.searchLISelectedValues.ReductionTypes.filter(o => o != $scope.LineItemInfoObj.ComplianceCodes.filter(obj => obj.action == "D")[0].reductiontype);
                break;
            case 'TrackCodes':
                if ($scope.LineItemInfoObj.TrackCodes.filter(obj => obj.action == "D").length > 0) {
                    var counter = 0;
                    for (var j = 0; j < data.length; j++) {
                        for (var k = 0; k < data[j].TrackCodes.length; k++) {
                            if (data[j].TrackCodes[k].Code == $scope.LineItemInfoObj.TrackCodes.filter(obj => obj.action == "D")[0].code) {
                                counter++;
                                break;
                            }
                        }
                    }
                }

                if ($scope.LineItemInfoObj.TrackCodes.filter(obj => obj.action == "D").length > 0 && counter == 1)
                    $scope.searchLISelectedValues.TrackCodes = $scope.searchLISelectedValues.TrackCodes.filter(o => o != $scope.LineItemInfoObj.TrackCodes.filter(obj => obj.action == "D")[0].code);
        }
    }

    if ($scope.PhaseCode === "ANA" || $scope.PhaseCode === "RVW") {
        $scope.AuditedCol = true;
        $scope.Audited = true;
        $scope.Final = false;
        $scope.Recon = false;
        $scope.ReconCol = false;
    }
    else if ($scope.PhaseCode === "RES") {
        $scope.AuditedCol = true;
        $scope.Audited = false;
        $scope.Final = true;
        $scope.Recon = false;
        $scope.ReconCol = false;
        //$scope.showUpdate = true;
    }
    else if ($scope.PhaseCode === "IRE") {
        $scope.AuditedCol = false;
        $scope.Audited = false;
        $scope.Final = false;
        $scope.Recon = true;
        $scope.ReconCol = true;
        //$scope.showUpdate = false;
    }

    //   $scope.PanelLineItemGridOptions.rowTemplate = t;
    $scope.PanelLineItemGridOptions.height = 0;
    $scope.PanelLineItemGridOptions.scrollable = true;


    function AuditedRateEditor(container, options) {
        if ($scope.EnterKey) {
            var AuditedRateVal = "<br><span title='" + options.model.AuditedRate + "'>" + kendo.toString(options.model.AuditedRate, "c4") + "</span>";
            if ($scope.PhaseCode == "RES")
                AuditedRateVal = "<br><span title='" + options.model.FinalRate + "'>" + kendo.toString(options.model.FinalRate, "c4") + "</span>";
            $('<input  name ="AuditedRate" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>' + AuditedRateVal).appendTo(container);
        }
        else {
            $('<input  name ="AuditedRate"  type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>').appendTo(container);

        }
    }
    function AuditedUnitsEditor(container, options) {
        if ($scope.EnterKey) {
            var AuditedUnitsVal = "<br><span title='" + options.model.AuditedUnits + "'>" + kendo.toString(options.model.AuditedUnits, "n2") + "</span>";
            if ($scope.PhaseCode == "RES")
                AuditedUnitsVal = "<br><span title='" + options.model.FinalUnits + "'>" + kendo.toString(options.model.FinalUnits, "n2") + "</span>";
            $('<input  name ="AuditedUnits" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>' + AuditedUnitsVal).appendTo(container);
        }
        else {
            $('<input  name ="AuditedUnits" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>').appendTo(container);

        }
    }

    function ReconRateEditor(container, options) {
        if ($scope.EnterKey) {
            var ReconRateVal = "<br><span title='" + options.model.ReconRate + "'>" + kendo.toString(options.model.ReconRate, "c4") + "</span>";
            $('<input  name ="ReconRate" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>' + ReconRateVal).appendTo(container);
        }
        else {
            $('<input  name ="ReconRate" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>').appendTo(container);

        }
    }
    function ReconUnitsEditor(container, options) {
        if ($scope.EnterKey) {
            var ReconUnitsVal = "<br><span title='" + options.model.ReconUnits + "'>" + kendo.toString(options.model.ReconUnits, "n2") + "</span>";
            $('<input  name ="ReconUnits" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>' + ReconUnitsVal).appendTo(container);
        }
        else {
            $('<input  name ="ReconUnits" type="number" style="color:black;" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '"/>').appendTo(container);

        }
    }

    //$scope.PanelLineItemGridOptions.dataBound = function (e)
    //{
    //   // $scope.PanelLineItemGrid.element.find('tbody tr:first').addClass('k-state-selected');
    //};

    $scope.getMatterInfoHeader = function (result) {
        $scope.MatterInfoHeader = " | " + $scope.Labels.lblPaneMatId + " " + result[0].MatterID + " | " + $scope.Labels.lblPaneMatName + " " + result[0].MatterName + " | " + $scope.Labels.lblPaneClmNo + " " + result[0].ClaimNo;
    }

    $scope.currentPanelId;
    $scope.PopupIndicator = "POPUP";
    //var InvoiceId = localStorageService.get("selectedinvoices");
    $scope.getCurrentPanelId = function (id, title) {
        $scope.showTitleMatterInfo = false;
        $scope.invoiceIds = $scope.initialInvoiceIds;
        if (id == "Unlock") {
            var res = $scope.invoiceIds.split(",");
            if (res.length > 1) {
                var invIds = "[";
                for (var i = 0; i < res.length; i++) {
                    invIds = invIds + "{ text:" + res[i] + ",value:'" + res[i] + "'},";
                }
                invIds = invIds + "]";

                const arrayofinvoices = $scope.invoiceIds.split(",");

                bootbox.prompt({
                    title: $scope.Labels.lblInvHomSelInv,
                    inputType: 'checkbox',
                    value: arrayofinvoices,
                    inputOptions: eval(invIds),

                    callback: function (result) {
                        if (result) {
                            if (String(result) != "[]")
                                result = result.join();
                            $http({
                                method: 'GET',
                                cache: false,
                                url: ReleaseLockedInvoiceAPI,
                                params: {
                                    envId: profileData.EnvId,
                                    invoiceIds: result,
                                    milestone: localStorageService.get("milestone"),
                                    empId: profileData.EmployeeId,
                                }

                            }).success(function (data) {

                                //will return to invoice Appeal Home Page
                                window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');

                            }).error(function (data) {
                                console.log(result.responseText);
                            });
                        }
                    }
                });
            }
            else {
                //LSS 3936
                var _invoiceMilestone = localStorageService.get("milestone");
                if (_invoiceMilestone == "ANF")
                    _invoiceMilestone = "CNL"
                $http({
                    method: 'GET',
                    cache: false,
                    url: ReleaseLockedInvoiceAPI,
                    params: {
                        envId: profileData.EnvId,
                        invoiceIds: $scope.invoiceIds,
                        milestone: _invoiceMilestone,
                        empId: profileData.EmployeeId,
                    }

                }).success(function (data) {

                    //will return to invoice Appeal Home Page
                    window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');

                }).error(function (data) {
                    console.log(result.responseText);
                });
            }


        }
        else if (id == "InvoiceHomeRecapReport") {
            $.ajax({
                url: getInvoiceListMatterAPI,
                data: {
                    envId: profileData.EnvId,
                    sInvoiceIds: $scope.invoiceIds
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    if (result.length <= 0) {
                        //bootbox.dialog({
                        //    message: $scope.Labels.lblInvHomNoPrevRec, //$scope.Labels.LawFirmInactiveMsg,
                        //    title: $scope.Labels.lblInvHomErrOcc
                        //});
                        showLssNotification('Info', $scope.Labels.lblInvHomNoPrevRec, 'error');
                    }
                    else {
                        if (result.length == 1) {
                            localStorageService.add("InvoiceForMatter", result[0].InvoiceID);
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            // $scope.invoiceIds = result;
                            $scope.checkSliderURLUpdate();
                            $scope.currentPanelId = id;
                            $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = result[0].InvoiceID;
                            $scope.navigateToContentTemplate();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                        else {
                            sInvReturn = result;
                            var invIds = "[";
                            for (var i = 0; i < sInvReturn.length; i++) {
                                invIds = invIds + "{ 'text':'" + sInvReturn[i].InvoiceID + "  " + "(" + "Matter ID:  " + sInvReturn[i].MatterID + "  ,  " + "Received Date:" + sInvReturn[i].ReceiptDate + "  ,  " + "Invoice Date: " + sInvReturn[i].InvoiceDate + "  " + ")" + "',value:" + sInvReturn[i].InvoiceID + "},";
                            }
                            invIds = invIds + "]";

                            bootbox.prompt({
                                title: $scope.Labels.lblInvHomSelInv,
                                inputType: 'select',
                                value: sInvReturn[0].InvoiceID,
                                inputOptions: eval(invIds),

                                callback: function (result) {
                                    if (result) {
                                        localStorageService.add("InvoiceForMatter", result);
                                        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                                        // $scope.invoiceIds = result;
                                        $scope.checkSliderURLUpdate();
                                        $scope.currentPanelId = id;
                                        $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = result;
                                        $scope.navigateToContentTemplate();

                                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                            $scope.$apply();
                                        }
                                    }
                                }
                            });


                        }

                    }


                }
            });
        }
        else if (id == "BackToPage") {
            //LSS-1702
            var msg = "";
            if (localStorageService.get("InvoiceFromToDo") == "Y") {
                msg = $scope.Labels.lblInvToDoReturnCnfrm;
            }
            else
                msg = $scope.Labels.lblInvHomReturnCnfrm;

            bootbox.dialog({
                message: msg,
                title: $scope.Labels.lblQuestion,
                closeButton: false,
                buttons: {
                    Yes: {
                        label: CommonLabels.Ok,
                        callback: function () {
                            if (localStorageService.get("InvoiceFromToDo") == "Y") {
                                window.location = returnFullUrl(localStorageService.get("ReturnPage"));
                            }
                            else {
                                localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
                                window.location = returnFullUrl("/Invoice/InvoicePhasesHome/");
                            }
                        }
                    },
                    No: {
                        label: CommonLabels.Cancel,
                        callback: function () {
                            return;
                        }
                    }
                }
            });
        }
        else if (id == "CompleteInvoice") {
            $scope.CompleteProcess(id);
        }

        else if (id == "ExpenseReserve") {
            if ($scope.PanelLineItemDataExchngInd)
                displayExpenseReserve(id);
            else
                return;
        }

        else if (id === "NotificationLetterReport") {
            var res = $scope.invoiceIds.split(",");
            if (res.length > 1) {
                var invIds = "[";
                for (var i = 0; i < res.length; i++) {
                    invIds = invIds + "{ text:" + res[i] + ",value:" + res[i] + "},";
                }
                invIds = invIds + "]";
                bootbox.prompt({
                    title: $scope.Labels.lblInvHomSelInv,
                    inputType: 'select',
                    value: res[0],
                    inputOptions: eval(invIds),

                    callback: function (result) {
                        if (result) {
                            let resultLocal = result;
                            localStorageService.add("invoiceResult", result);

                            $http({
                                method: 'GET',
                                cache: false,
                                url: getNotificationLetterReportDataAPI,
                                params: {
                                    envId: profileData.EnvId,
                                    invoiceId: result,
                                    employeeId: profileData.EmployeeId,
                                    fromName: profileData.FirstName,
                                    sendEmailInd: "N"
                                }
                            }).success(function (data) {
                                var outData = data;
                                outData = outData.replace("'><nobr>", ";display:block;'><nobr>");
                                if (outData != '') {
                                    $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                                    $scope.checkSliderURLUpdate();
                                    $scope.currentPanelId = id;
                                    $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = resultLocal;
                                    if (title == $scope.Labels.ReconsiderationLetterEmailWithNotes) {
                                        localStorageService.add("ReconsiderationLetterEmailWithNotes", true);
                                    } else {
                                        localStorageService.add("ReconsiderationLetterEmailWithNotes", false);
                                    }
                                } else {
                                    //$scope.LabelNots = GetScreenLocalizationLabels("NotificationLetterReport");
                                    //bootbox.alert({
                                    //    message: $scope.Labels.NoFRsMessage,
                                    //    title: "Information"
                                    //});
                                    showLssNotification("", $scope.Labels.NoFRsMessage, 'warning');
                                }
                            })
                        }
                    }
                });


            }
            else {
                $scope.HasNotificationLetter = false;
                $.ajax({
                    url: getNotifLetterDocFileDetailIdAPI,
                    data: {
                        EnvId: profileData.EnvId,
                        Invoice_Id: res[0],
                        Doc_Type: "NL",

                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.HasNotificationLetter = result > 0 ? false : true;
                    },
                    error: function (result) {

                    }
                });
                if (localStorageService.get("invPhaseCode") == 'RES') {
                    //LSS-5580 - Start - Correccted Issue with the notification letter date in resolution
                    if (!$scope.HasNotificationLetter) {
                        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                        $scope.checkSliderURLUpdate();
                        $scope.currentPanelId = 'NotificationLetter';
                    }
                    //LSS-5580 - End
                    else {
                        showLssNotification('', $scope.Labels.NotifLetterNotExists, 'success');
                    }

                }
                else {
                    $http({
                        method: 'GET',
                        cache: false,
                        url: getNotificationLetterReportDataAPI,
                        params: {
                            envId: profileData.EnvId,
                            invoiceId: $scope.invoiceIds,
                            employeeId: profileData.EmployeeId,
                            fromName: profileData.FirstName,
                            sendEmailInd: "N"
                        }
                    }).success(function (data) {
                        var outData = data;
                        localStorageService.add("invoiceResult", $scope.invoiceIds);
                        outData = outData.replace("'><nobr>", ";display:block;'><nobr>");
                        if (outData != '') {
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            $scope.checkSliderURLUpdate();
                            $scope.currentPanelId = id;
                            if (title == $scope.Labels.ReconsiderationLetterEmailWithNotes) {
                                localStorageService.add("ReconsiderationLetterEmailWithNotes", true);
                            } else {
                                localStorageService.add("ReconsiderationLetterEmailWithNotes", false);
                            }
                        } else {
                            //$scope.LabelNots = GetScreenLocalizationLabels("NotificationLetterReport");
                            //bootbox.alert({
                            //    message: $scope.Labels.NoFRsMessage,
                            //    title: "Information"
                            //});
                            showLssNotification('', $scope.Labels.NoFRsMessage, 'success');

                        }
                    })
                }



            }


        }
        else if (id === "ExceptionNotes") {
            var result = JSON.parse(sessionStorage.getItem("selectedinvoiceswithMatterExp"));


            if (result.length > 1) {
                var invIds = "[";
                for (var i = 0; i < result.length; i++) {
                    var inv_matterid = result[i].MatterID + '.' + result[i].Invoiceid;
                    invIds = invIds + "{ text:'" + result[i].Invoiceid + "-(Matter: " + result[i].MatterID + ")'" + ",value:'" + inv_matterid + "'},";
                }
                invIds = invIds + "]";
                bootbox.prompt({
                    title: $scope.Labels.lblInvHomSelInv,
                    inputType: 'select',
                    value: result[0].MatterID + '.' + result[0].Invoiceid,
                    inputOptions: eval(invIds),

                    callback: function (result) {
                        if (result) {
                            let matter_invoice = result.split(".");
                            localStorageService.add("ExceptionInvoiceId", matter_invoice[1]);
                            localStorageService.add("matterResult", matter_invoice[0]);
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            // $scope.invoiceIds = result;
                            $scope.checkSliderURLUpdate();
                            $scope.currentPanelId = id;
                            $scope.navigateToContentTemplate();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    }
                });

            }
            else {
                localStorageService.add("matterResult", result[0].MatterID);
                localStorageService.add("ExceptionInvoiceId", result[0].Invoiceid);
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                // $scope.invoiceIds = result;
                $scope.checkSliderURLUpdate();
                $scope.currentPanelId = id;
                $scope.navigateToContentTemplate();
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }

            }
        }
        else if (id === "CancelRCOInvoice") {
            bootbox.dialog({
                message: $scope.Labels.CancelRCOMsg,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            $.ajax({
                                url: cancelReconsiderAPI,
                                type: 'POST',
                                contentType: "application/json",
                                data: JSON.stringify({
                                    envId: profileData.EnvId,
                                    invoiceid: $scope.invoiceIds,
                                    employeeId: profileData.EmployeeId,
                                    CurrentMilestone: localStorageService.get("milestone")
                                }),
                                dataType: "json",
                                async: true,
                                cache: false,
                                success: function (result) {
                                    localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
                                    window.location = returnFullUrl("/Invoice/InvoicePhasesHome/");
                                },
                                error: function (result) {
                                    console.log(result.responseText);
                                }
                            });
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                    }
                }
            });
        }
        else if (id === "DocumentManagement") {
            var result = localStorageService.get("selectedinvoiceswithMatter");
            if (result.length > 1) {
                var selectedResult = result;
                var invIds = "[";
                for (var i = 0; i < result.length; i++) {
                    invIds = invIds + "{ text:" + result[i].Invoiceid + ",value:" + result[i].Invoiceid + "},";
                }
                invIds = invIds + "]";
                bootbox.prompt({
                    title: $scope.Labels.lblInvHomSelInv,
                    inputType: 'select',
                    value: result[0].Invoiceid,
                    inputOptions: eval(invIds),
                    callback: function (result) {
                        if (result) {
                            var selectedInvRes = localStorageService.get("selectedinvoiceswithMatter");
                            var selectedMatterId = "";
                            for (var i = 0; i < selectedInvRes.length; i++) {
                                if (selectedInvRes[i].Invoiceid == result)
                                    selectedMatterId = selectedInvRes[i].MatterID;
                            }
                            localStorageService.add("_ViewFromInvoice", true);
                            localStorageService.add("invoiceResult", result);
                            $scope.showTitleMatterInfo = true;
                            var selectedMatterInfo = $.grep(selectedResult, function (item) {
                                return item.Invoiceid == result;
                            });
                            $scope.getMatterInfoHeader(selectedMatterInfo);
                            localStorageService.add("SelectedMatterId", selectedMatterId);
                            localStorageService.add("_matterId", selectedMatterId)
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            $scope.checkSliderURLUpdate();
                            $scope.currentPanelId = id;
                            debugger
                            $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = result;
                            $scope.navigateToContentTemplate();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    }
                });

            }
            else {
                localStorageService.add("_ViewFromInvoice", true);
                localStorageService.add("_matterId", result[0].MatterID)
                localStorageService.add("invoiceResult", $scope.invoiceIds);
                $scope.showTitleMatterInfo = true;
                $scope.getMatterInfoHeader(result);
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                $scope.checkSliderURLUpdate();
                $scope.currentPanelId = id;
                $scope.navigateToContentTemplate();
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
        else if (id === "MatterBudgetDetails") {
            var result = localStorageService.get("selectedinvoiceswithMatter");
            if (result.length > 1) {
                var selectedResult = result;
                var invIds = "[";
                for (var i = 0; i < result.length; i++) {
                    invIds = invIds + "{ text:" + result[i].Invoiceid + ",value:" + result[i].Invoiceid + "},";
                }
                invIds = invIds + "]";
                bootbox.prompt({
                    title: $scope.Labels.lblInvHomSelInv,
                    inputType: 'select',
                    value: result[0].Invoiceid,
                    inputOptions: eval(invIds),
                    callback: function (result) {
                        if (result) {
                            var selectedInvRes = localStorageService.get("selectedinvoiceswithMatter");
                            var selectedMatterId = "";
                            for (var i = 0; i < selectedInvRes.length; i++) {
                                if (selectedInvRes[i].Invoiceid == result)
                                    selectedMatterId = selectedInvRes[i].MatterID;
                            }
                            localStorageService.add("invoiceResult", result);
                            localStorageService.add("SelectedMatterId", selectedMatterId);
                            $scope.showTitleMatterInfo = true;
                            var selectedMatterInfo = $.grep(selectedResult, function (item) {
                                return item.Invoiceid == result;
                            });
                            $scope.getMatterInfoHeader(selectedMatterInfo);
                            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                            $scope.checkSliderURLUpdate();
                            $scope.currentPanelId = id;
                            $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = result;
                            $scope.navigateToContentTemplate();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    }
                });

            }
            else {
                localStorageService.add("SelectedMatterId", result[0].MatterID);
                localStorageService.add("invoiceResult", $scope.invoiceIds);
                $scope.showTitleMatterInfo = true;
                $scope.getMatterInfoHeader(result);
                $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                $scope.checkSliderURLUpdate();
                $scope.currentPanelId = id;
                $scope.navigateToContentTemplate();
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
        else {
            if (id === "InvoiceSummaryReport" || id === "PreliminaryReport" || id === "TimekeeperReport" || id === "InvoiceRecapReport") {
                $scope.titleforPrelimHeading = 'Linetem';
                var res = $scope.invoiceIds.split(",");
                if (res.length > 1) {
                    var invIds = "[";
                    for (var i = 0; i < res.length; i++) {
                        invIds = invIds + "{ text:" + res[i] + ",value:" + res[i] + "},";
                    }
                    invIds = invIds + "]";
                    bootbox.prompt({
                        title: $scope.Labels.lblInvHomSelInv,
                        inputType: 'select',
                        value: res[0],
                        inputOptions: eval(invIds),

                        callback: function (result) {
                            if (result) {
                                localStorageService.add("invoiceResult", result);
                                $scope.currentPanelId = id;
                                if (id == "InvoiceRecapReport")
                                    $scope.CheckPromptPaydiscountAndShowLetter(id, result);
                                else {
                                    $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                                    $scope.checkSliderURLUpdate();
                                    $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = result;
                                    $scope.navigateToContentTemplate();
                                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                        $scope.$apply();
                                    }
                                }
                            }
                        }
                    });
                }
                else {
                    localStorageService.add("invoiceResult", $scope.invoiceIds);
                    $scope.currentPanelId = id;
                    if (id == "InvoiceRecapReport")
                        $scope.CheckPromptPaydiscountAndShowLetter(id, $scope.invoiceIds);
                    else {
                        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                        $scope.checkSliderURLUpdate();
                    }
                }
            }
            else {
                $scope.currentPanelId = id;
                if (title == $scope.Labels.ReconsiderationLetterEmailWithNotes) {
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", true);
                } else {
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", false);
                }


                if (id == "InvoiceSelection") {
                    localStorageService.remove("LockReviewerId");
                }

                if (id == "InvoiceDocumentsLineItem") {
                    $scope.panelId = "InvoiceDocumentsLineItem";
                    $scope.currentPanelId = "InvoiceDocuments";
                    localStorageService.add("lineItemLiSeq", title);

                }
                else if (id == "InvoiceDocuments") {
                    $scope.panelId = "InvoiceDocuments";
                    localStorageService.remove("lineItemLiSeq")
                }

                if (id == "AppealDocumentsLineItem") {
                    $scope.panelId = "AppealDocumentsLineItem";
                    $scope.currentPanelId = "AppealDocuments";
                    localStorageService.add("lineItemLiSeq", title);

                }
                else if (id == "AppealDocuments") {
                    $scope.panelId = "AppealDocuments";
                    localStorageService.remove("lineItemLiSeq")
                }


                if (id == "ReconsiderationLetterEmail") {
                    $scope.currentPanelId = "ReconsiderationRecapLetterEmail";
                    $scope.CheckPromptPaydiscountAndShowLetter(id, $scope.invoiceIds);
                }
                else {
                    if ((id == "InvoiceDocuments" || id == "InvoiceDocumentsLineItem") && $scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE") {
                        $scope.currentPanelId = "InvoiceDocuments";
                        var _url = returnAppUrl(true) + '/Views/Invoice/InvoicePhasesLineItems/' + $scope.currentPanelId + '.htm?POPUP=true';
                        commonLssService.showInWindow($("#dialogNoModal"), $scope.dialogNoModal, "Expense Receipts | Selected Invoice : " + $scope.invoiceIdHeader, _url, $(window).width() - 5 + "px", $(window).height() - 110 + "px", null, $scope.OnExpReceiptsDialogClose, $scope.OnExpRecMin, $scope.OnExpRecMax);
                        $("#dialogNoModal").parent().css({ "z-index": "500" });
                    }
                    else {
                        $scope.CloseOtherPanels();
                        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                        $scope.checkSliderURLUpdate();
                        $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = $scope.invoiceIdHeader;
                    }
                }
            }
        }
    }

    $scope.OnExpReceiptsDialogClose = function () {
        if ($("#dialogNoModal") !== undefined && $("#dialogNoModal").data("kendoWindow")) {
            var dialogNoM = $("#dialogNoModal").data("kendoWindow");
            dialogNoM.content("");

            if ($scope.currentPanelId == "InvoiceDocuments") {
                $.ajax({
                    url: getInvoiceExpenseReceiptsAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iInvoiceId: $scope.invoiceIds,
                    },
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        $("#InvoiceDocuments1").removeClass("fa fa-book fa-3x mdicolor");
                        $("#InvoiceDocuments1").removeClass("fa fa-book fa-3x mdicolor redcolorappealdocs");
                        if (result.length > 0) {
                            var returnedData = [];
                            returnedData = $.grep(result, function (element, index) {
                                return (element.DocmanName !== "")
                            });

                            if (returnedData.length == 0) {
                                $scope.InvoiceDocs = 0;
                                $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor");
                            }
                            else {
                                $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor redcolorappealdocs");
                            }
                        }
                        else {
                            $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor");
                        }
                    }
                });
            }
            if (($scope.panelId == "AppealDocumentsLineItem" && $scope.currentPanelId == "AppealDocuments") || ($scope.panelId == "InvoiceDocumentsLineItem" && $scope.currentPanelId == "InvoiceDocuments")) {
                $scope.GetOneLineItemAPI();
            }

        }

    };

    $scope.OnExpRecMin = function () {
        if ($("#dialogNoModal") !== undefined && $("#dialogNoModal").data("kendoWindow")) {
            var dialogNoM = $("#dialogNoModal").data("kendoWindow");
            $("#dialogNoModal").parent().css({
                "min-width": "325px !important", "z-index": "500"
            });
            $("#dialogNoModal").parent().width(350);
        }
    };

    $scope.OnExpRecMax = function () {
        if ($("#dialogNoModal") !== undefined && $("#dialogNoModal").data("kendoWindow")) {
            $("#dialogNoModal").parent().css({ "z-index": "500" });
        }
    };

    $scope.CheckPromptPaydiscountAndShowLetter = function (id, SelectedInvoiceId) {
        var ChkDiscount;
        $.ajax({
            url: CheckforPromptPayDiscountAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: SelectedInvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                ChkDiscount = result;
            },
            error: function (result) {
            }
        });
        if (ChkDiscount > 0) {
            var showPrompts;
            localStorageService.add("DoNotRemoveInvoiceResult", "Y");
            $.ajax({
                url: GetDoNotShowMessageAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    Phase: "recon"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    showPrompts = result;
                },
                error: function (result) {
                }
            });
            localStorageService.add("ApplyDiscountAndShowMessage", "N");
            if (showPrompts == "Y") {
                localStorageService.add("InvoiceDiscoutValue", ChkDiscount);
                localStorageService.add("inv_PromptPayPhase", "recon");
                var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/InvoiceDiscountPrompt.html?popup=true";
                commonLssService.showInModalWindow($("#dialogDiscount"), $scope.dialogDiscount, "Question", _url, $(window).width() - 550 + "px", $(window).height() - 500 + "px", null, $scope.UpdateInvoiceDiscountPCT);
            }
            else
                $scope.UpdateInvoiceDiscountPCT();
        }
        else {
            localStorageService.remove("DoNotRemoveInvoiceResult");
            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
            $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = SelectedInvoiceId;
            $scope.checkSliderURLUpdate();
            $scope.navigateToContentTemplate();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest')
                $scope.$apply();
        }
    }

    $scope.UpdateInvoiceDiscountPCT = function () {
        var SelectedInvoiceId = "";
        var res = $scope.invoiceIds.split(",");
        if (res.length > 1)
            SelectedInvoiceId = localStorageService.get("invoiceResult");
        else
            SelectedInvoiceId = $scope.invoiceIds;

        $.ajax({
            url: UpdateInvoiceDiscountPCTAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: SelectedInvoiceId,
                cleardisc: localStorageService.get("ApplyDiscountAndShowMessage")

            },
            dataType: "json",
            async: false,
            success: function (result) {
                var showPrompts = result;
            },
            error: function (result) {
            }
        });
        localStorageService.add("InvoiceDiscoutValue", null);
        localStorageService.add("ApplyDiscountAndShowMessage", "N");
        localStorageService.add("inv_PromptPayPhase", null);
        //display the view panel
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = SelectedInvoiceId;
        $scope.checkSliderURLUpdate();
        $scope.navigateToContentTemplate();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest')
            $scope.$apply();
    }


    function displayExpenseReserve(id) {
        var invoiceNumber = $scope.invoiceIds.replace(/[',"]/, "");

        $.ajax({
            url: getExpenseReserveDx,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.invoiceIds.replace(/[',"]/, ""),

            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.expenseReserveXML = result;
            },
            error: function (result) {
                $scope.expenseReserveXML = 'ERROR#Error in Expense Reserves:' + result.responseText;
                //$scope.expenseReserveXML = '';
            }
        });



        if ($scope.expenseReserveXML.split("#")[0] == "ERROR") {
            //bootbox.dialog({
            //    message: $scope.expenseReserveXML.split("#")[1],
            //    title: $scope.Labels.lblInvHomErrOcc
            //});

            showLssNotification('Info', $scope.expenseReserveXML.split("#")[1], 'error');
        }

        else {
            localStorageService.add("ExpenseReserve", ($scope.expenseReserveXML.replace(/['"]+/g, "'")));
            localStorageService.add("InvoiceDX", $scope.invoiceIds.replace(/[',"]/, ""));
            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
            $scope.checkSliderURLUpdate();
            $scope.currentPanelId = id;
        }
    }

    var lstInvoiceIdsForCompletion = [];
    var lstInvoiceIdsForQAReview = [];
    var CommentsNeeded;
    var InvDtls;
    var DefaultLetterFormat;

    $scope.CompleteProcess = function (id) {
        lstSegInvIds = SplitInvoiceIdsForQAReview();

        $.each(lstSegInvIds, function (key, value) {
            if (key === "Y") lstInvoiceIdsForQAReview = value;
            else lstInvoiceIdsForCompletion = value;
        });

        if (lstInvoiceIdsForQAReview.length > 0)
            $scope.QAReviewRequired();

        if (lstInvoiceIdsForCompletion.length > 0)
            $scope.HandleCompleteProcess();
    }

    function SplitInvoiceIdsForQAReview() {
        $.ajax({
            url: splitInvoiceIdsForQAreview,
            data: {
                EnvId: profileData.EnvId,
                InvoiceIds: $scope.invoiceIds,
                milestone: $scope.PhaseCode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                lstSegInvIds = result;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return lstSegInvIds;
    }

    $scope.QAReviewRequired = function () {

        CurrentMilestone = GetCurrentMilestone();
        if ((CurrentMilestone === "BEG") || (CurrentMilestone == 'AFR') || (CurrentMilestone == 'AWV')) {
            $scope.OperateInvoiceWithQAReviewRequiredYes();
        }
        else {
            lstInvoiceIdsForCompletion = lstInvoiceIdsForQAReview;
            $scope.HandleCompleteProcess();
        }

    };

    $scope.OperateInvoiceWithQAReviewRequiredYes = function () {
        InvDtls = $scope.GetInvFRAmntAndMailInd();

        let contentcode = InvDtls.ContentCode;
        if (lstInvoiceIdsForQAReview.length === 1) {
            if (InvDtls.MailStatus === "Y") {
                $scope.ShowNotificationMail(contentcode);
            }
            else {
                CheckForBatchMailAndSendToQAReview();
            }
        }
        else {
            CheckForBatchMailAndSendToQAReview();
        }
    };

    function CheckForBatchMailAndSendToQAReview() {
        if (InvDtls.SendBatchEmail === "Y") {
            GetReviewerId();
            SendBatchMail();
        }
        $scope.MoveTOQAReview();
        if ($scope.fromRWClose) {
            $scope.fromRWClose = false;
            $scope.CloseVWPanel();
            $('#CompleteInvoice').click();
        }
    }

    function GetReviewerId() {
        $.ajax({
            url: GetApproverAndReviewerEmailIDAPI,
            data: {
                invoiceId: lstInvoiceIdsForQAReview[0],
                letterType: InvDtls.ContentCode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                localStorageService.add("QAReviewEmployeeId", result.EmployeeId);
            },
            error: function (result) {
            }
        });
    }

    $scope.ShowNotificationMail = function (contentcode) {
        let matterId, claimNo, firmName = '';

        if ($scope.selectedinvoiceswithMatter.length > 0) {
            matterId = $scope.selectedinvoiceswithMatter[0].MatterID;
            claimNo = $scope.selectedinvoiceswithMatter[0].ClaimNo;
            firmName = $scope.selectedinvoiceswithMatter[0].firmName;
        }
        let params = {
            "contentcode": contentcode,
            'invoiceId': lstInvoiceIdsForQAReview[0],
            'matterId': matterId,
            'claimNo': claimNo,
            'firmName': firmName,
            'daysToWait': InvDtls.DaysToWait
        };
        commonLssService.setPopupParameters(params);
        let _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/QAReviewNotificationMail.htm?POPUP=true";
        commonLssService.showInModalWindow($("#dialogQAReviewNotification"), $scope.dialogQAReviewNotification, "QA Review Notification", _url, $(window).width() - 430 + "px", $(window).height() - 40 + "px", null, $scope.QAReviewDialogClose);
    };

    $scope.QAReviewDialogClose = function () {
        if (InvDtls.SendBatchEmail === "Y") {
            SendBatchMail();
        }

        if (localStorageService.get("QAReviewMailSent") == "OK") {
            localStorageService.remove('QAReviewMailSent');
            $scope.MoveToQAReviewAfterMail();
        }
    };

    $scope.MoveToQAReviewAfterMail = function () {
        var selectedTags = lstInvoiceIdsForQAReview.join(",");
        if (selectedTags) {
            $scope.SelectedInvIds = new kendo.data.DataSource({
                schema: {
                    model: {
                        id: "id",
                        InvoiceId: "InvoiceId"
                    }
                }
            });
            var InvIds;
            $.each(selectedTags.toString().split(','), function (index, value) {
                var IdsObj;
                var idval = index + 1;
                IdsObj = JSON.parse('{"id":"' + idval + '", "InvoiceId":"' + value + '"}');
                $scope.SelectedInvIds.fetch(function () {
                    $scope.SelectedInvIds.pushUpdate(IdsObj);
                })
            });
            $scope.SelectedInvIds.fetch(function () {
                InvIds = JSON.stringify(this.data());
            })

            $.ajax({
                url: SetQAReviewMilestoneAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    InvoiceId: InvIds,
                    szMileStone: 'RVW',
                    iEmpId: localStorageService.get("userProfileData").EmployeeId,
                    iLockId: InvDtls.ReviewerId,
                    iAssEmpId: 0
                },
                dataType: "json",
                success: function (result) {
                    window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                }
            });
        }
    }

    $scope.HandleCompleteProcess = function () {

        CommentsNeeded = GetLiniItemsForNLComments();
        DefaultLetterFormat = GetDefaultLetterFormat();

        if (DefaultLetterFormat.split("~")[0] === "N") {
            if ($scope.PhaseCode === "IRE")
                bootbox.alert({
                    message: "Invoice(s) with Id's " + DefaultLetterFormat.split("~")[1] + " could not be completed as the selections requested in Letter Formatting for the Reconsideration Recap are not met with this invoice(s).", title: "Legal Solutions Suite"
                });
            else
                bootbox.alert({
                    message: "Invoice(s) with Id's " + DefaultLetterFormat.split("~")[1] + " could not be completed as the selections requested in Letter Formatting for the Recap are not met with this invoice(s).", title: "Legal Solutions Suite"
                });
        }
        else {
            if ($scope.PhaseCode === "IRE") {
                budgetbyComapnyExceeded = CheckCompanyBudgetExceedsForInvoiceMatter();
                if (budgetbyComapnyExceeded) {
                    bootbox.dialog({
                        message: $scope.Labels.PLNI_BudgetExceeded,
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Ok: {
                                label: CommonLabels.Ok,
                                callback: function () {
                                    $.ajax({
                                        url: cancelReconsiderAPI,
                                        type: 'POST',
                                        contentType: "application/json",
                                        data: JSON.stringify({
                                            envId: profileData.EnvId,
                                            invoiceid: $scope.invoiceIds,
                                            employeeId: profileData.EmployeeId,
                                            CurrentMilestone: localStorageService.get("milestone")
                                        }),
                                        dataType: "json",
                                        async: true,
                                        cache: false,
                                        success: function (result) {
                                            localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
                                            window.location = returnFullUrl("/Invoice/InvoicePhasesHome/");
                                        },
                                        error: function (result) {
                                            console.log(result.responseText);
                                        }
                                    });
                                }
                            }
                        }
                    });
                }
                else
                    ShowCompleteNavigation(0);
            }
            else {
                if (CommentsNeeded > 0) {
                    bootbox.dialog({
                        message: $scope.Labels.lblInvHomCommentFR,
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    LoadFRLineItems = true;
                                    $scope.RefreshGrid();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    LoadFRLineItems = false;
                                    $scope.RefreshGrid();
                                }
                            }
                        }
                    });
                }
                else {
                    if ($scope.PhaseCode === "RES")
                        HandleCompleteNavigationForResolution(CommentsNeeded);
                    else
                        ShowCompleteNavigation(CommentsNeeded);
                }
            }
        }
    }

    function ShowCompleteNavigation(CommentsNeeded) {
        localStorageService.add("InvsForCompletion", lstInvoiceIdsForCompletion.join("~"));
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        $scope.checkSliderURLUpdate();
        $scope.currentPanelId = "Complete";
    }

    function HandleCompleteNavigationForResolution(CommentsNeeded) {
        InvDtls = GetInvoicesUsingList();
        if (InvDtls.ResponseDt === "" && InvDtls.ResponseWaivedDt == '') {
            var ModifyNotDate = InvDtls.NotificationDt.toString().replace(/[/]/g, "~");

            var params = {
                "InvoiceId": InvDtls.InvoiceId, "FirmNotificationDate": ModifyNotDate, "CurrentMilestone": InvDtls.CurrMilestone
            };
            commonLssService.setPopupParameters(params);
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/ShowResponseWaivedScreen/" + InvDtls.InvoiceId + "," + ModifyNotDate + "," + InvDtls.CurrMilestone;
            //showInModalWindow($("#dialogResponse"), "Response/Waived", _url, $(window).width() - 950 + "px", $(window).height() - 270 + "px", null, $scope.RWClose);

            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ResponseWaived.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogResponse"), $scope.dialogResponse, "Response/Waived", _url, $(window).width() - 950 + "px", $(window).height() - 270 + "px", null, $scope.RWClose);
        }
        else
            ShowCompleteNavigation(CommentsNeeded);
    }

    $scope.RWClose = function () {
        if (localStorageService.get("RWClose") === "OK") {

            if (lstInvoiceIdsForQAReview.length === 1) {
                if ($("#dialogResponse") !== undefined && $("#dialogResponse").data("kendoWindow")) {
                    var dialogInvoiceSort = $("#dialogResponse").data("kendoWindow");
                    dialogInvoiceSort.destroy();
                    $("<div id='dialogResponse'></div>").insertAfter("#dialogTKHistory");
                }
                $scope.fromRWClose = true;
                $scope.OperateInvoiceWithQAReviewRequiredYes();
            } else {
                ShowCompleteNavigation(0);
                $scope.navigateToContentTemplate();
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
    }

    function GetInvoicesUsingList() {
        $.ajax({
            url: getInvoicesUsingListAPI,
            data: {
                EnvId: profileData.EnvId,
                InvoiceId: $scope.invoiceIds.split("~")[0]
            },
            dataType: "json",
            async: false,
            success: function (result) {
                InvDtls = result;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return InvDtls;
    }

    function GetLiniItemsForNLComments() {

        $.ajax({
            url: CheckForRequiredNLCommentsAPI,
            data: {
                EnvId: profileData.EnvId,
                sInvoiceIds: lstInvoiceIdsForCompletion.join(",")
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                CommentsNeeded = result;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return CommentsNeeded;
    }

    function CheckCompanyBudgetExceedsForInvoiceMatter() {
        $.ajax({
            url: CheckCompanyBudgetExceedsForMatterAPI,
            data: {
                iEnvId: profileData.EnvId,
                MatterId: $scope.selectedinvoiceswithMatter[0].MatterID,
                InvoiceId: lstInvoiceIdsForCompletion[0],
                phase: $scope.PhaseCode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                ;
                budgetbyComapnyExceeded = result;
            },
            error: function (result) {
                console.log(result);
            }
        });

        return budgetbyComapnyExceeded;
    }

    function GetDefaultLetterFormat() {
        $.ajax({
            url: GetDefaultLetterFormatAPI,
            data: {
                EnvId: profileData.EnvId,
                sInvoiceIds: lstInvoiceIdsForCompletion.join(","),
                LetterType: $scope.PhaseCode === "IRE" ? "2" : "1"
            },
            dataType: "json",
            async: false,
            success: function (result) {
                DefaultLetterFormat = result;
                $scope.ReconsettingForNotes = DefaultLetterFormat;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return DefaultLetterFormat;
    }

    $scope.MoveTOQAReview = function () {
        localStorageService.add("InvoicelstForQAReview", lstInvoiceIdsForQAReview.join(","));
        localStorageService.add("LockReviewerId", InvDtls.ReviewerId);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        $scope.checkSliderURLUpdate();
        $scope.currentPanelId = "InvoiceSelection";
    }

    $scope.GetInvFRAmntAndMailInd = function () {
        $.ajax({
            url: getInvFRAmntandMailAPI,
            data: {
                EnvId: profileData.EnvId,
                InvoiceId: lstInvoiceIdsForQAReview[0]
            },
            dataType: "json",
            async: false,
            success: function (result) {
                InvDtls = result;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return InvDtls;
    }

    function SendBatchMail() {
        var assignedEmployeeId = localStorageService.get("QAReviewEmployeeId");

        if (!assignedEmployeeId)
            assignedEmployeeId = 0;

        $.ajax({
            url: BatchApprovalInsertEmailDataAPI,
            data: {
                invoiceId: lstInvoiceIdsForQAReview[0],
                employeeId: assignedEmployeeId,
                approverType: "Reviewer",
                milestone: "RVW",
                userId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            success: function (result) {
            },
            error: function (result) {
            }
        });
    }

    function GetCurrentMilestone() {
        $.ajax({
            url: getCurrentMilestoneAPI,
            data: {
                EnvId: profileData.EnvId,
                InvoiceId: lstInvoiceIdsForQAReview[0]
            },
            dataType: "json",
            async: false,
            success: function (result) {
                CurrentMilestone = result;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        return CurrentMilestone;
    }

    $scope.navigateToContentTemplate = function () {
        if ($scope.currentPanelId == "OriginalInvoice") {
            localStorageService.add("HomeViewInv", "LiViewInv");
        }
        if ($scope.currentPanelId === "DocumentManagement") {
            return 'Views/Matter/MatterInformation/' + $scope.currentPanelId + '.htm?updated=' + $scope.updateTime;
        }
        if ($scope.currentPanelId === "InvoiceDocuments" && $scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE") { }
        else {
            var _selectedMenu = $scope.findMenuItem($scope.currentPanelId);
            $scope.currentPanelTitle = (_selectedMenu ? _selectedMenu.DisplayName : $scope.currentPanelId);
            if ($scope.currentPanelId != undefined) {
                return 'Views/Invoice/InvoicePhasesLineItems/' + $scope.currentPanelId + '.htm?updated=' + $scope.updateTime;
            }
        }
    }

    $scope.findMenuItem = function (_htmlName) {
        $scope.PhaseCode = localStorageService.get("invPhaseCode");
        $scope.PhaseName = localStorageService.get("invPhaseName");
        for (var i = 0, iMax = $scope.InvoiceMenuGroups.length; i < iMax; i++) {
            mg = $scope.InvoiceMenuGroups[i];
            for (var j = 0, jMax = mg.MenuItems.length; j < jMax; j++) {
                if (mg.MenuItems[j].HtmlName === _htmlName)
                    return mg.MenuItems[j];
                if ($scope.PhaseCode == "RVW" || $scope.PhaseCode == "ANA" || $scope.PhaseCode == "RES" || $scope.PhaseCode == "IRE") {
                    if (mg.MenuItems[j].HtmlName == "Unlock")
                        mg.MenuItems[j].ToolTip = $scope.Labels.lblPhaseUnlock
                }
            }
        }
        return null;
    }

    //$scope.onContentTemplateLoaded = function () {
    $('.vwpanel-close').click(function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            localStorageService.add("cDirty", 'false');
            e.preventDefault();
            e.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            $('.vwpanel-close').click();
                            localStorageService.add("cDirty", 'false');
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
        else {
            if ($scope.currentPanelId == "GlobalUpdate") {
                localStorageService.add("GlobalUpdateClose", "Yes");
            }
            $scope.CloseVWPanel();
        }
    });

    $scope.CloseVWPanel = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        $('.vwpanel-header.inner-vwpanel').find('.textheaderFormat')[0].innerHTML = $scope.invoiceIdHeader;
        if ($scope.currentPanelId == "DisplayConfiguration") {
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            if (localStorageService.get('saveflag') == 'Y') {
                localStorageService.remove('saveflag');
                $route.reload();
            }
            else {
                localStorageService.add('saveflag', 'N')
                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            }
        }

        if ($scope.currentPanelId == "AppealDocuments") {
            if ($scope.PhaseCode === "IRE") {
                $.ajax({
                    url: getAppealInvoiceDocumentsAPI,
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify({
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iInvoiceId: $scope.invoiceIds,
                    }),
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        $scope.AppealDocsCount = result.length;
                        $("#AppealDocuments1").removeClass("mdi mdi-file-document redcolorappealdocs");
                        $("#AppealDocuments1").removeClass("mdi mdi-file-document");
                        if ($scope.AppealDocsCount > 0)
                            $("#AppealDocuments1").addClass("mdi mdi-file-document redcolorappealdocs");
                        else
                            $("#AppealDocuments1").addClass("mdi mdi-file-document");

                    }
                });
            }
        }

        if ($scope.currentPanelId == "InvoiceDocuments") {
            $.ajax({
                url: getInvoiceExpenseReceiptsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    iInvoiceId: $scope.invoiceIds,
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    $("#InvoiceDocuments1").removeClass("fa fa-book fa-3x mdicolor");
                    $("#InvoiceDocuments1").removeClass("fa fa-book fa-3x mdicolor redcolorappealdocs");
                    if (result.length > 0) {
                        var returnedData = [];
                        returnedData = $.grep(result, function (element, index) {
                            return (element.DocmanName !== "")
                        });

                        if (returnedData.length == 0) {
                            $scope.InvoiceDocs = 0;
                            $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor");
                        }
                        else {
                            $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor redcolorappealdocs");
                        }
                    }
                    else {
                        $("#InvoiceDocuments1").addClass("fa fa-book fa-3x mdicolor");
                    }
                }
            });
        }

        if (($scope.panelId == "AppealDocumentsLineItem" && $scope.currentPanelId == "AppealDocuments") || ($scope.panelId == "InvoiceDocumentsLineItem" && $scope.currentPanelId == "InvoiceDocuments")) {
            $scope.GetOneLineItemAPI();
        }

        if ($scope.currentPanelId == "GlobalUpdate") {
            $scope.FilterSearchActualValues();
            var guClose = localStorageService.get("GlobalUpdateClose");
            if (guClose == "Yes") {
                localStorageService.add("GlobalUpdateClose", "");
                $scope.RefreshGrid();
            }
        }
    }

    $scope.checkSliderURLUpdate = function () {
        $scope.updateTime = Date.now();
    }
    $scope.showLineItemHistory = function () {
        setTimeout(function () {
            var params = {
                "InvoiceId": SelectedLineItem.InvoiceId, "PanelLineItemSeq": SelectedLineItem.LiSeq
            };
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/PanelLineItemsHistory.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogHistory"), $scope.dialogHistory, $scope.Labels.LineItemHistoryPopupTitle, _url, $(window).width() - 450 + "px", $(window).height() - 200 + "px", null, $scope.onHistoryPopupClose);
        });
    }

    $scope.showLineItemNotes = function (uid) {
        var SelectedLine;
        if (uid != undefined || uid != null) {
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLine = liGrid.dataItem(row);
        }
        else {
            SelectedLine = SelectedLineItem;
        }

        setTimeout(function () {
            localStorageService.add("LineItemReconNotes", SelectedLine.ReconNotes);
            localStorageService.add("LineItemInternalReconNotes", SelectedLine.InternalReconNotes);

            var params = {
                "InvoiceId": SelectedLine.InvoiceId, "ListSeq": SelectedLine.LiSeq, "BlockSeq": SelectedLine.BlockSeq, "InvoiceComponent": $scope.PhaseCode,
                "IsResponseCommentExists": SelectedLine.HasRNLComments, "IsNotificationCommentExists": SelectedLine.HasComments, "IsCCFRExists": SelectedLine.ReductionTypeCd, "LICurrent": SelectedLine
            };
            var wHeight = 40;
            if ($scope.PhaseCode === "ANA" || $scope.PhaseCode === "RVW") {
                wHeight = 150;
            }
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/PanelLineItemsNotes.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogInvoiceNotes"), $scope.dialogInvoiceNotes, $scope.Labels.InvoiceNotesPopupTitle, _url, $(window).width() - 300 + "px", $(window).height() - wHeight + "px", null, $scope.onNotesPopupClose);
            setTimeout(function () {
                $('div.k-widget.k-window').css("left", "280px");
            });
        });
    }

    $scope.showInvoiceSummaryReport = function () {
        var Ispopup = 1;
        var params = {
            "Ispopup": Ispopup
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/InvoiceSummaryReport.html?POPUP=true";
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/PanelLineItemsHistory/" + SelectedLineItem.InvoiceId + "," + SelectedLineItem.LiSeq;
        //commonLssService.showInModalWindow($("#dialogHistory"), $scope.dialogHistory, $scope.Labels.LineItemHistoryPopupTitle, _url, $(window).width() - 450 + "px", $(window).height() - 200 + "px", null, null);
        commonLssService.showInModalWindow($("#dialogInvSummaryReport"), $scope.dialogInvSummaryReport, "Invoice Summary Report", _url, $(window).width() - 255 + "px", $(window).height() - 40 + "px", null, $scope.onInvoiceSummaryReportClose);
    }

    $scope.onInvoiceSummaryReportClose = function () {
        localStorageService.add("InvoiceSummaryFirstTimeLoad", null);

        //if ($("#dialogInvSummaryReport") !== undefined && $("#dialogInvSummaryReport").data("kendoWindow")) {
        //    var dialogInvoiceSort = $("#dialogInvSummaryReport").data("kendoWindow");
        //    dialogInvoiceSort.destroy();
        //    $("<div id='dialogInvSummaryReport'></div>").insertAfter("#dialogInvLISort");
        //}
    }

    $scope.onNotesPopupClose = function () {
        $("#dialogNotice").data("kendoWindow").destroy();
        //$scope.RefreshGrid();
        $scope.GetOneLineItemAPI();

        //if ($("#dialogInvoiceNotes") !== undefined && $("#dialogInvoiceNotes").data("kendoWindow")) {
        //    var dialogInvoiceSort = $("#dialogInvoiceNotes").data("kendoWindow");
        //    dialogInvoiceSort.destroy();
        //    $("<div id='dialogInvoiceNotes'></div>").insertAfter("#dialogNoticeLetter");
        //}
    }

    $scope.onHistoryPopupClose = function () {
        //$scope.RefreshGrid();
        $scope.GetOneLineItemAPI();
    }

    $scope.ShowExcHrsInvDetails = function (event) {
        if (event != null && event != undefined && event.dataItem != undefined) {
            var uid = event.dataItem.uid;
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLineItemNotice = liGrid.dataItem(row);
        }
        var li = SelectedLineItemNotice;
        setTimeout(function () {
            var params = {
                "InvoiceId": li.InvoiceId, "tkCode": li.Timekeeper, "chargeDate": kendo.toString(li.Date, "MM/dd/yyyy")
            };
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ExcessHoursInvoiceDetails.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogExcHoursInvoices"), $scope.dialogExcHoursInvoices, "Excess Hours Invoices History", _url, $(window).width() - 255 + "px", $(window).height() - 330 + "px", null, $scope.onExcHoursPopupClose);
        });
    }

    $scope.showNotificationLetter = function (uid) {
        var commentType = "NL";
        var Primarycompcode = "0";
        if (uid != undefined || uid != null) {
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLineItemNotice = liGrid.dataItem(row);
        }
        else {
            SelectedLineItemNotice = SelectedLineItem;
        }

        var primaryCCodeObj = $.grep(SelectedLineItemNotice.lstCompCodes, function (obj) {
            if (obj.PrimaryInd == "Y")
                return obj;
        });

        Primarycompcode = primaryCCodeObj[0].Code;

        $scope.AddedFRCodeNoticeLI = SelectedLineItemNotice;
        localStorageService.add("IsFRCodeAdded", "Y");

        var params = {
            "CommentType": commentType, "InvoiceId": SelectedLineItemNotice.InvoiceId, "ListSeq": SelectedLineItemNotice.LiSeq, "BlockSeq": SelectedLineItemNotice.BlockSeq, "CompCode": Primarycompcode
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/NoticeLetter/" + commentType + "," + SelectedLineItem.InvoiceId + "," + SelectedLineItem.LiSeq + "," + SelectedLineItem.BlockSeq;
        commonLssService.showInModalWindow($("#dialogNoticeLetter"), $scope.dialogNoticeLetter, $scope.Labels.NoticeLetterPopupTitle, _url, $(window).width() - 255 + "px", $(window).height() - 100 + "px", null, $scope.OnNLClose);
    }

    $scope.OnNLClose = function () {
        $scope.GetOneLineItemAPI();
        if ($("#dialogNoticeLetter") !== undefined && $("#dialogNoticeLetter").data("kendoWindow")) {
            var dialogNL = $("#dialogNoticeLetter").data("kendoWindow");
            dialogNL.content("");
        }

        var gridRowIndex = localStorageService.get('rowIndex');
        var gridCellIndex = localStorageService.get('cellIndex');
        var mygrid = $("#PanelLineItemGrid").data("kendoGrid");

        if (gridRowIndex != null && gridCellIndex != null) {
            $(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex)).closest("table").focus();
            mygrid.editCell(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex));
        }
        localStorageService.add("IsFRCodeAdded", null);
        $scope.AddedFRCodeNoticeLI = [];
    }

    $scope.DownloadExpenseReceipt = function (uid) {
        //debugger;
        //alert('Download Expense Receipt');
        if (uid != undefined || uid != null) {
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLineItemNotice = liGrid.dataItem(row);
        }
        else {
            SelectedLineItemNotice = SelectedLineItem;
        }

        var docManId = SelectedLineItemNotice.ExpReceiptDocManId;
        //TODO: Download file here !

        $http({
            method: 'GET',
            cache: false,
            url: "" + openInvoiceDocumentAPI + "?iEnvId=" + localStorageService.get("userProfileData").EnvId + "&iDocManId=0" + "&iVersionNum=" + 0 + "&DocManFileDetailsId=" + docManId,
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        }).success(function (data, status, headers) {
            $scope.hideLoading = false;
            var octetStreamMime = 'application/octet-stream';
            var success = false;

            // Get the headers
            headers = headers();
            var info = headers['content-type'].split("|");
            //info[0].replace(/^^/g, ' ');
            var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',') || 'download.bin';
            var contentType = info[1] || octetStreamMime;

            try {

                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], { type: contentType });
                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
            }

            if (!success) {
                // Get the blob url creator
                var urlCreator = webkitURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        // Try to simulate a click
                        try {
                            // Prepare a blob URL
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);

                            // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                            link.setAttribute("download", filename);

                            // Simulate clicking the download link
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        // Fallback to window.location method
                        try {
                            // Prepare a blob URL
                            // Use application/octet-stream when using window.location to force download
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], { type: octetStreamMime });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {

                // Fallback to window.open method
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }
            /******************/


        }).error(function (data, status) {
            $scope.hideLoading = false;
            console.log("Request failed with status: " + status);

        });
    }

    $scope.showNotificationLetterResponse = function (uid) {
        var commentType = "RC";
        if (uid != undefined || uid != null) {
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLineItemNotice = liGrid.dataItem(row);
        }
        else {
            SelectedLineItemNotice = SelectedLineItem;
        }

        var params = {
            "CommentType": commentType, "InvoiceId": SelectedLineItemNotice.InvoiceId, "ListSeq": SelectedLineItemNotice.LiSeq, "BlockSeq": SelectedLineItemNotice.BlockSeq //, "CompCode": Primarycompcode
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogNoticeLetter"), $scope.dialogNoticeLetter, $scope.Labels.NoticeLetterPopupTitle, _url, $(window).width() - 255 + "px", $(window).height() - 100 + "px", null, $scope.OnNLRClose);
    }
    $scope.OnNLRClose = function () {
        $scope.GetOneLineItemAPI();
        if ($("#dialogNoticeLetter") !== undefined && $("#dialogNoticeLetter").data("kendoWindow")) {
            var dialogNL = $("#dialogNoticeLetter").data("kendoWindow");
            dialogNL.content("");
        }
    }

    $scope.selectedLI = function (dataItem, element) {
        localStorageService.add("TrackmatterId", dataItem.MatterId);
        localStorageService.add("TrackInvoiceId", dataItem.InvoiceId);
        $scope.PageRequired = false;
        $scope.result = false;
        $scope.showtrkclists = false;
        $scope.showcclists = false;
        $scope.TK = dataItem.Timekeeper;
        $scope.InvId = dataItem.InvoiceId;
        $scope.LineItemSeq = dataItem.LiSeq;
        $scope.MatId = dataItem.MatterId;
        $scope.BlkSeq = dataItem.BlockSeq;
        $scope.ORate = dataItem.Rate;
        $scope.OUnits = dataItem.Units;
        $scope.OAmount = dataItem.Amount;
        $scope.Narrative = dataItem.Narrative;
        $scope.CompCode = dataItem.CompCode;
        $scope.TrackCode = dataItem.TrackCode;
        $scope.ReconNotes = dataItem.ReconNotes;
        $scope.TaskDesc = dataItem.TaskCode + ' - ' + dataItem.TaskDesc;
        $scope.ActivityDesc = dataItem.ActivityCode + ' - ' + dataItem.ActivityDesc;
        $scope.InternalReconNotes = dataItem.InternalReconNotes;
        localStorageService.add("LineItemReconNotes", $scope.ReconNotes);
        localStorageService.add("LineItemInternalReconNotes", $scope.InternalReconNotes);
        $("#txtAudRate").val(dataItem.AuditedRate);
        $("#txtAudUnits").val(dataItem.AuditedUnits);
        $("#txtFinalRate").val(dataItem.FinalRate);
        $("#txtFinalUnits").val(dataItem.FinalUnits);
        $("#txtReconRate").val(dataItem.ReconRate);
        $("#txtReconUnits").val(dataItem.ReconUnits);
        $scope.FRate = dataItem.FinalRate;
        $scope.ARate = dataItem.AuditedRate;
        $scope.FUnits = dataItem.FinalUnits;
        $scope.AUnits = dataItem.AuditedUnits;
        $scope.RRate = dataItem.ReconRate;
        $scope.RUnits = dataItem.ReconUnits;
        if ($scope.BlkSeq <= 0) {
            $scope.Unblock = $scope.Labels.LIUnblock;
        }
        else {
            $scope.Unblock = $scope.Labels.LIReblock;
        }
        $scope.ShowSubtotal = true;
        localStorageService.add("AppliedTrkCodeAry", []);

    }

    $scope.LineItemNotes = function (uid) {
        $scope.showLineItemNotes(uid);
    }
    $scope.LineItemHistory = function () {
        $scope.showLineItemHistory();
    }

    $scope.LineItemUnblock = function (event) {
        if ($scope.BlkSeq <= 0)
            $scope.UnblockNarrative(null, event);
        else
            $scope.ReblockNarrative(event);
    }

    $scope.LineItemSave = function () {
        $scope.LineItemDataSave();
    }
    $scope.LineItemCancel = function () {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            localStorageService.add("cDirty", 'false');
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {

                            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
                            if ($scope.expandedRow != null) {
                                liGrid.collapseRow($scope.expandedRow);
                            }
                            localStorageService.add("cDirty", 'false');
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
        else {
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            if ($scope.expandedRow != null) {
                liGrid.collapseRow($scope.expandedRow);
            }
        }
    }


    function FillLineItemDetailsObject() {
        var AuditedRate = $("#txtAudRate").val();
        var AuditedUnits = $("#txtAudUnits").val();
        var FinalRate = $("#txtFinalRate").val();
        var FinalUnits = $("#txtFinalUnits").val();
        var ReconRate = $("#txtReconRate").val();
        var ReconUnits = $("#txtReconUnits").val();
        var listCCodes = $("#lstCompCodes").data("kendoMultiSelect").value();
        var listTCodes = $("#lstTrackCodes").data("kendoMultiSelect").value();

        SelectedCCValue = [];
        $.each(listCCodes, function (index, item) {
            $.grep($scope.compDataSource, function (obj) {
                if (obj.ComplianceCd === item) {
                    if (obj.Phase == $scope.PhaseCode || obj.Phase == null)
                        obj.Phase = $scope.PhaseCode;
                    //obj.PrimaryInd = item.PrimaryInd;
                    if ($scope.PrimaryInd === item) {
                        obj.PrimaryInd = "Y";
                    } else {
                        obj.PrimaryInd = "N";
                    }
                    SelectedCCValue.push(obj);
                }
            });
        });
        FillCompCodeInfo(SelectedCCValue);
        //$scope.ComplianceCodes
        SelectedTCValue = [];
        $.each(listTCodes, function (index, item) {
            $.grep($scope.tackCodeDataSource, function (obj) {
                if (obj.TrackCd === item) {
                    SelectedTCValue.push(obj);
                }
            });
        });
        FillTrackCodeInfo(SelectedTCValue);

        $scope.LineItemInfoObj.Action = "U";
        $scope.LineItemInfoObj.Rate = SelectedLineItem.Rate;
        $scope.LineItemInfoObj.Units = SelectedLineItem.Units;
        $scope.LineItemInfoObj.Narrative = SelectedLineItem.Narrative;
        $scope.LineItemInfoObj.AuditedRate = AuditedRate;
        $scope.LineItemInfoObj.AuditedUnits = AuditedUnits;
        if ($scope.PhaseCode === "RES") {
            $scope.LineItemInfoObj.FinalRate = SelectedLineItem.FinalRate;
            $scope.LineItemInfoObj.FinalUnits = SelectedLineItem.FinalUnits;
        } else {
            $scope.LineItemInfoObj.FinalRate = FinalRate;
            $scope.LineItemInfoObj.FinalUnits = FinalUnits;
        }
        $scope.LineItemInfoObj.ReconRate = ReconRate;
        $scope.LineItemInfoObj.ReconUnits = ReconUnits;
        $scope.LineItemInfoObj.Id = SelectedLineItem.Id;
        $scope.LineItemInfoObj.InvoiceId = SelectedLineItem.InvoiceId
        $scope.LineItemInfoObj.LiSeq = SelectedLineItem.LiSeq;
        $scope.LineItemInfoObj.BlockSeq = SelectedLineItem.BlockSeq;
        $scope.LineItemInfoObj.ComplianceCodes = $scope.ComplianceCodes;
        $scope.LineItemInfoObj.TrackCodes = $scope.TrackCodes;
    }

    $scope.LineItemDataSave = function () {
        FillLineItemDetailsObject();
        var IsValid = true;
        if ($scope.PhaseCode === "IRE") {
            var reconRate = $("#txtReconRate").val();
            var reconUnit = $("#txtReconUnits").val();
            var reconAmt = eval(reconRate) * eval(reconUnit);
            if (eval(reconRate) > eval($scope.ORate)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.ReconRateValidationMsg)
            }
            else if (eval(reconRate) < eval($scope.FRate)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.ReconRateLessThanFinalValidationMsg)
            }
            else if (eval(reconUnit) > eval($scope.OUnits)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.ReconUnitValidationMsg)
            }
            else if (eval(reconAmt) > eval($scope.OAmount)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.ReconRateLessThanFinalValidationMsg)
            }
        }
        else if ($scope.PhaseCode === "RES") {
            finalRate = $("#txtFinalRate").val();
            finalUnits = $("#txtFinalUnits").val();
            var finalAmt = eval(finalRate) * eval(finalUnits);
            if (eval(finalRate) > eval($scope.ORate)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FinalRateValidationMsg)
            }
            else if (eval(finalAmt) > eval($scope.OAmount)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FinalUnitValidationMsg)
            }
        }
        else {
            audRate = $("#txtAudRate").val();
            audUnits = $("#txtAudUnits").val();
            var audAmt = eval(audRate) * eval(audUnits);
            if (eval(audRate) > eval($scope.ORate)) {
                IsValid = false;
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.AuditedRateValidationMsg)
            }
            else if (eval(audAmt) > eval($scope.OAmount)) {
                IsValid = false;
                CalcAmount = audAmt
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FinalUnitValidationMsg + CalcAmount)
            }
        }

        if (IsValid) {
            $.ajax({
                url: updateLineItemsAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    iEmpId: localStorageService.get("userProfileData").EmployeeId,
                    iInvoiceId: $scope.InvId,
                    xComponent: $scope.PhaseCode,
                    lineitemInfo: JSON.stringify($scope.LineItemInfoObj),
                },
                dataType: "json",
                success: function (result) {
                    //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SaveMessage)
                    showLssNotification('', $scope.Labels.SaveMessage, 'success');
                    //$scope.RefreshGrid();
                    $scope.GetOneLineItemAPI();
                },
                error: function (result) {
                    console.log(result.responseText);
                }
            });
        }

    }

    /*
    $scope.showComplianceCode = function (btnImageId) {
        $scope.objSq = btnImageId;
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/ComplianceCodePopup/" + $scope.InvId;
        //showInModalWindow($("#dialogCompCode"), $scope.Labels.CompCodePopupTitle, _url, $(window).width() - 650 + "px", $(window).height() - 100 + "px", null, $scope.onCompCodeClose);
     
        var params = { 'InvId': $scope.InvId };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ComplianceCode.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogCompCode"), $scope.dialogCompCode, $scope.Labels.CompCodePopupTitle, _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onCompCodeClose);
     
     
    }
     
    $scope.onCompCodeClose = function () {
        var compCDs = "";
        var AppliedCompCodeAry = [];
        var LineItemCompCodeAry = [];
        var SelectedCompCode = localStorageService.get("SelectedCompCodes");
        if (SelectedCompCode != null && SelectedCompCode.length != 0) {
            $.each(SelectedCompCode, function (index, item) {
                LineItemCompCodeAry.push({ code: item.ComplianceCd });
                AppliedCompCodeAry.push(item.ComplianceCd);
            });
            compCDs = AppliedCompCodeAry.toString();
        }
        var ObjCtl = $("#ComplianceCode_" + $scope.objSq)[0];
        $("#ComplianceCode_" + $scope.objSq)[0].value = compCDs;
        $("#ComplianceCode_" + $scope.objSq)[0].focus();
        insertTask(null, ObjCtl);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
     
        //if ($("#dialogCompCode") !== undefined && $("#dialogCompCode").data("kendoWindow")) {
        //    var dialogInvoiceSort = $("#dialogCompCode").data("kendoWindow");
        //    dialogInvoiceSort.destroy();
        //    $("<div id='dialogCompCode'></div>").insertAfter("#dialogInvoiceNotes");
        //}
    }
     
    $scope.showTrackCode = function (btnImageId) {
        $scope.objSq = btnImageId;
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadTrackCodeScreen/" + "LineItems," + $scope.InvId + "," + $scope.MatId;
        //showInModalWindow($("#dialogTrackCode"), $scope.Labels.TrackCodesPopupTitle, _url, $(window).width() - 650 + "px", $(window).height() - 100 + "px", null, $scope.onTrackCodeClose);
     
        var params = { 'LineItems': 'LineItems', 'InvId': $scope.InvId, 'MatId': $scope.MatId };
        commonLssService.setPopupParameters(params);
     
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/TrackCode.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogTrackCode"), $scope.dialogTrackCode, $scope.Labels.TrackCodesPopupTitle, _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onTrackCodeClose);
     
     
    }
     
    $scope.onTrackCodeClose = function () {
        var trackCDs = "";
        var AppliedTrkCodeAry = [];
        var LineItemTrkCodeAry = [];
        var SelectedTrackcodes = localStorageService.get("SelectedTrkCodes");
        if (SelectedTrackcodes != null && SelectedTrackcodes.length != 0) {
            $.each(SelectedTrackcodes, function (index, item) {
                LineItemTrkCodeAry.push({ code: item.TrackCd });
                AppliedTrkCodeAry.push(item.TrackCd);
            });
            if (AppliedTrkCodeAry.length > 0 && typeof AppliedTrkCodeAry !== 'undefined') {
                trackCDs = AppliedTrkCodeAry.toString();
            }
        }
        var ObjCtl = $("#TrackCode_" + $scope.objSq)[0];
        if (trackCDs != '') {
            $("#TrackCode_" + $scope.objSq)[0].value = trackCDs;
        }
        $("#TrackCode_" + $scope.objSq)[0].focus();
        insertTask(null, ObjCtl);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $("#dialogNewTrackCode").data("kendoWindow").destroy();
        //if ($("#dialogTrackCode") !== undefined && $("#dialogTrackCode").data("kendoWindow")) {
        //    var dialogInvoiceSort = $("#dialogTrackCode").data("kendoWindow");
        //    dialogInvoiceSort.destroy();
        //    $("<div id='dialogTrackCode'></div>").insertAfter("#dialogCompCode");
        //}
    } */
    var isDialogOpen = false;
    $scope.ReblockNarrative = function (event) {
        $scope.UnblockData = new kendo.data.DataSource({
            schema: {
                model: {
                    id: "id",
                    InvoiceId: "InvoiceId",
                    rate: "rate",
                    finalrate: "finalrate",
                    auditedrate: "auditedrate",
                    finalunits: "finalunits",
                    auditedunits: "auditedunits",
                    Units: "Units",
                    Narrative: "Narrative",
                    CompCode: "CompCode",
                    TrackCode: "TrackCode",
                    LiSeq: "LiSeq",
                    blockSeq: "blockSeq",
                    action: "action"
                }
            }
        });
        var unblockTaskObj;
        //if (SelectedLineItem == null || SelectedLineItem == "") {
        if (event != null && event.dataItem != undefined) {
            var uid = event.dataItem.uid;
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            SelectedLineItem = liGrid.dataItem(row);
            $scope.UnblockScroll = liGrid.content[0].scrollTop;
            localStorageService.add("ReblockData", "Save");
        }
        //}


        if (!isDialogOpen) {
            isDialogOpen = true;
            bootbox.dialog({
                message: $scope.Labels.ReblockMsg,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            $scope.selectedLI(SelectedLineItem, null);
                            unblockTaskObj = JSON.parse('{"id":"0","InvoiceId":"' + $scope.InvId + '","rate":"' + $scope.ORate + '", "finalrate":"' + $scope.FRate + '", "auditedrate":"' + $scope.ARate + '", "finalunits":"' + $scope.FUnits + '", "auditedunits":"' + $scope.AUnits + '", "Units":"0", "Narrative":"", "ComplianceCode":"", "TrackCode":"","CompCode":"", "TrackCode":"","LiSeq":"' + $scope.LineItemSeq + '","blockSeq":"0","action":"D"}');
                            $scope.UnblockData.fetch(function () {
                                $scope.UnblockData.pushUpdate(unblockTaskObj);
                            })
                            setTimeout(function () {
                                $scope.UnblockSave('Reblock');
                                isDialogOpen = false;
                            }, 100);
                        }
                    },
                    NO: {
                        label: CommonLabels.No,
                        callback: function () {
                            isDialogOpen = false;
                        }
                    }
                },
                onEscape: function () {
                    isDialogOpen = false;
                }
            });
        }
    }

    $scope.UnblockNarrative = function (uid, $event) {
        if ($event !== undefined)
            $event.preventDefault();

        //if (event != null) {
        //    if (event.dataItem != undefined)
        //        var uid = event.dataItem.uid;
        //    else
        //        var uid = SelectedLineItem.uid;
        //}

        if (uid == undefined || uid == null)
            uid = SelectedLineItem.uid;

        var row = $("[data-uid=" + uid + "]");

        var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
        $scope.UnblockScroll = liGrid.content[0].scrollTop;
        $scope.getLIdetails = SelectedLineItem = liGrid.dataItem(row);
        $scope.selectedLI(SelectedLineItem, null);

        var params = {
            'LIData': $scope.getLIdetails
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/UnblockNarrative.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogUnblockNarrative"), $scope.dialogUnblockNarrative, $scope.Labels.PLNI_UnblockLineItems, _url, $(window).width() - 250 + "px", $(window).height() - 100 + "px", null, $scope.onUnblockClose);

        /*
        $scope.lineItemEdit = false;
        $scope.UnblockShow = true;
     
        $scope.isUnblock = true;
        $scope.isRefresh = false;
     
        if (event != null) {
            if (event.dataItem != undefined)
                var uid = event.dataItem.uid;
            else
                var uid = SelectedLineItem.uid;
            var row = $("[data-uid=" + uid + "]");
            var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
            var selectedItem = liGrid.dataItem(row);
            $scope.getLIdetails = selectedItem;
            $scope.UnblockStatus = "UB";
            if ($scope.expandedRow != null) {
                $('#UnblockLIgrid').removeAttr('id');
                liGrid.collapseRow($scope.expandedRow);
                if ($scope.expandedRow[0] != row[0]) {
                    liGrid.expandRow(row);
                }
                else {
                    liGrid.expandRow(row);
                }
            }
            else {
                liGrid.expandRow(row);
            }
        }
        //alert("unblock narrative");
     
        //var result = $.ajax({
        //    url: getOneLineItemAPI,
        //    data: {
        //        iEnvID: profileData.EnvId,
        //        iInvoiceId: $scope.InvId,
        //        ilistSeq: $scope.LineItemSeq,
        //        iblockSeq: $scope.BlkSeq
        //    },
        //    dataType: "json",
        //    async: false,
        //    cache: true,
        //    success: function (result) {
        //    },
        //    error: function (result) {
        //    }
        //});
     
        //$scope.getLIdetails = result.responseJSON[0];
        $scope.EnUnits = 0;
        $scope.ReUnits = $scope.getLIdetails.Units;
     
        $scope.UnblockData = new kendo.data.DataSource({
            schema: {
                model: {
                    id: "id",
                    InvoiceId: "InvoiceId",
                    rate: "rate",
                    finalrate: "finalrate",
                    auditedrate: "auditedrate",
                    finalunits: "finalunits",
                    auditedunits: "auditedunits",
                    Units: "Units",
                    Narrative: "Narrative",
                    CompCode: "CompCode",
                    TrackCode: "TrackCode",
                    LiSeq: "LiSeq",
                    blockSeq: "blockSeq",
                    action: "action"
                }
            }
        });
     
        var data = [
        { Id: 1, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: "" },
        {
            Id: 2, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 3, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 4, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 5, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 6, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 7, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 8, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 9, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        {
            Id: 10, Units: "", Narrative1: "", ComplianceCode: "", TrackCode: ""
        },
        ];
     
     
        var dataSourceUnblock = new kendo.data.DataSource({
            transport: {
                read: function (e) {
                    e.success(data);
                },
                update: function (e) {
                    e.success();
                },
                create: function (e) {
                    var item = e.data;
                    item.Id = data.length + 1;
                    e.success(item);
                }
            },
            schema: {
                model: {
                    id: "Id",
                    fields: {
                        Id: { type: "number" },
                        Units: { type: "number" },
                        Narrative1: { type: "string" },
                        ComplianceCode: { type: "string" },
                        TrackCode: { type: "string" }
                    }
                }
            }
        });
     
     
        var grid = $("#UnblockLIgrid").kendoGrid({
            dataSource: dataSourceUnblock,
            scrollable: false,
            navigatable: true,
            columns: [
        { field: "Id", title: "#", width: "50px" },
        {
            field: "Units", title: $scope.Labels.Units,
            template: "<input id=\"Units_#:Id#\" type=\"number\" class=\"k-textbox\" value=\"#:Units#\" style=\" width:100%\" />",
            editor: numberEditor,
            width: "80px"
        },
        {
            field: "Narrative1", title: $scope.Labels.Narrative1,
            template: "<input id=\"Narrative_#:Id#\" type=\"text\" class=\"k-textbox\" value=\"#:Narrative1#\" style=\" width:100%\" />",
            width: "150px"
        },
        {
            field: "ComplianceCode", title: $scope.Labels.ComplianceCode,
            template: "<input id=\"ComplianceCode_#:Id#\" type=\"text\" class=\"k-textbox\" onblur=\"ComplianceCodeValidation(ComplianceCode_#:Id#)\" value=\"#:ComplianceCode#\" style=\" width:75%\" /><img id=\"imgCompCode_#:Id#\" src=\"Content/images/appicons/CompCode.png\" class=\"k-link\" /> ",
            width: "130px"
        },
        {
            field: "TrackCode", title: $scope.Labels.TrackCode,
            template: "<input id=\"TrackCode_#:Id#\" type=\"text\" class=\"k-textbox\" onblur=\"TrackCodeValidation(TrackCode_#:Id#)\" value=\"#:TrackCode#\" style=\" width:75%\" /><img id=\"imgTrackCode_#:Id#\" src=\"Content/images/appicons/TrackCode.png\" class=\"k-link\" />",
            width: "130px"
        },
            ]
        }).data("kendoGrid");
     
        //function onDataBound(arg) {
        //    console.log("Grid data bound");
        //    //$("imgCompCode").unbind('click');
        //    //$("imgCompCode").bind('click', function (event) {
        //    //    event.preventDefault();
        //    //    event.stopPropagation();
        //    //    console.log("Grid data bound in  event");
        //    //});
        //}
     
        function ComplianceCodePopup() {
            alert("Compliance code");
        }
     
        function numberEditor(container, options) {
            if (options.model.Units != "D" || options.model.dirty == true) {
                $('<input name="' + options.field + '"/>')
                        .appendTo(container)
                        .kendoNumericTextBox({
                            format: "n0",
                            decimals: 2,
                            min: 0,
                            step: 1
                        });
            }
            else {
                grid.closeCell();
            }
        };
     
        var taskgrid = $("#UnblockLIgrid").data("kendoGrid");
        taskgrid.table.on("change", ".k-textbox", insertTask);
        taskgrid.table.on("click", ".k-link", popupValues);
     
        function popupValues(e) {
            var btnImageName;
            btnImageId = e.target.id;
            if (btnImageId.indexOf("_") !== -1) {
                btnImageName = btnImageId.split("_")[0];
                btnImageId = btnImageId.split("_")[1];
            }
            btnImageId = parseInt(btnImageId);
            if (btnImageName === "imgCompCode") {
                SelectedValues = $("#ComplianceCode_" + btnImageId)[0].value;
                var AppliedCompCodeAry = [];
                var SelectedCompCode = SelectedValues.split(',');
                if (SelectedCompCode != null && SelectedCompCode.length != 0) {
                    $.each(SelectedCompCode, function (index, item) {
                        AppliedCompCodeAry.push(item);
                    });
                }
                localStorageService.add("AppliedCompCodeAry", AppliedCompCodeAry);
                $scope.showComplianceCode(btnImageId);
            }
            else if (btnImageName === "imgTrackCode") {
                SelectedValues = $("#TrackCode_" + btnImageId)[0].value;
                var AppliedTrkCodeAry = [];
                var SelectedTrackcodes = SelectedValues.split(',');
                if (SelectedTrackcodes != null && SelectedTrackcodes.length != 0) {
                    $.each(SelectedTrackcodes, function (index, item) {
                        AppliedTrkCodeAry.push(item);
                    });
                }
                localStorageService.add("AppliedTrkCodeAry", AppliedTrkCodeAry);
                $scope.showTrackCode(btnImageId);
            }
        } */
    }

    $scope.onUnblockClose = function () {
        $scope.UnblockData = localStorageService.get("UnblockData");
        localStorageService.add("UnblockData", null);
        if ($scope.UnblockData !== null)
            $scope.UnblockSave('Unblock');
        else {
            var gridRowIndex = localStorageService.get('rowIndex');
            var gridCellIndex = localStorageService.get('cellIndex');
            var currentselectedtd;
            var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
            mygrid.select(mygrid.tbody.find("tr").eq(gridRowIndex));
            mygrid.editCell(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(10));
            mygrid.closeCell();
            currentselectedtd = $(mygrid.current().closest('tr')[0]).find('td:eq(16)');
            mygrid.current(currentselectedtd);
            $(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(16)).closest("table").focus();
        }
        var liGrid = $("#PanelLineItemGrid").data("kendoGrid");
        liGrid.content[0].scrollTop = $scope.UnblockScroll;
    }
    //Ranjan-LSS-3981
    /*
    $scope.formatNumber = function (i) {
        return Math.round(i * 100) / 100;
    }
    function insertTask(e, objId) {
        var taskGridUnits;
        if (e != null || e === undefined) {
            taskGridId = e.target.id;
            taskGridCol = e.target.id;
        }
        else {
            taskGridId = objId.id;
            taskGridCol = objId.id;
        }
     
        if (taskGridId.indexOf("_") !== -1) {
            taskGridId = taskGridId.split("_")[1];
        }
        taskGridId = parseInt(taskGridId);
        if (taskGridCol.indexOf("Units_") !== -1) {
            taskGridUnits = $("#" + taskGridCol)[0].value;
            if (taskGridUnits == "") taskGridUnits = "0";
            if (taskGridUnits != "") {
                if ($scope.UnblockData._data.length > 0) {
                    var preUnitVal = 0;
                    if ($scope.UnblockData._data[taskGridId - 1] != undefined) {
                        preUnitVal = $scope.UnblockData._data[taskGridId - 1].Units
                        if (preUnitVal == "") preUnitVal = "0";
                    }
                    //Ranjan-LSS-3981
                    $scope.EnUnits = $scope.formatNumber(parseFloat($scope.EnUnits) - parseFloat(preUnitVal));
                    $scope.ReUnits = $scope.formatNumber(parseFloat($scope.ReUnits) + parseFloat(preUnitVal));
                }
                $scope.EnUnits = $scope.formatNumber(parseFloat($scope.EnUnits) + parseFloat(taskGridUnits));
                $scope.ReUnits = $scope.formatNumber(parseFloat($scope.ReUnits) - parseFloat(taskGridUnits));
                if ($scope.ReUnits == 0) {
                    $scope.btnUnblockSave = false;
                    $scope.showError = false;
                    $scope.UnblockErrorMsg = "";
                }
                else if ($scope.ReUnits <= 0) {
                    $scope.btnUnblockSave = true;
                    $scope.showError = true;
                    $scope.UnblockErrorMsg = $scope.Labels.UnblockUnitMsg;
                }
                else {
                    $scope.btnUnblockSave = true;
                    $scope.showError = false;
                    $scope.UnblockErrorMsg = "";
                }
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        }
     
        taskGridUnits = $("#Units_" + taskGridId)[0].value;
        taskGridNarrative = $("#Narrative_" + taskGridId)[0].value;
        taskGridCompCode = $("#ComplianceCode_" + taskGridId)[0].value;
        taskGridTrackCode = $("#TrackCode_" + taskGridId)[0].value;
        $scope.NewUnblockedAuditedUnit = taskGridUnits;
        $scope.NewUnblockedAuditedRate = $scope.ORate;
        if (taskGridCompCode != "")
            CalculateAuditedRateUnitsForComplianceCodes(taskGridCompCode, taskGridUnits);
     
        PushTaskDataforFee(taskGridId, taskGridUnits, taskGridNarrative, taskGridCompCode, taskGridTrackCode);
     
    }
     
    var unblockTaskObj;
    function PushTaskDataforFee(taskGridId, taskGridUnits, taskGridNarrative, taskGridCompCode, taskGridTrackCode) {
        unblockTaskObj = JSON.parse('{"id":' + taskGridId + ',"InvoiceId":"' + $scope.InvId + '","rate":"' + $scope.ORate + '", "finalrate":"' + $scope.NewUnblockedAuditedRate + '", "auditedrate":"' + $scope.NewUnblockedAuditedRate + '", "finalunits":"' + $scope.NewUnblockedAuditedUnit + '", "auditedunits":"' + $scope.NewUnblockedAuditedUnit + '", "Units":"' + taskGridUnits + '", "Narrative":"' + taskGridNarrative + '", "CompCode":"' + taskGridCompCode + '", "TrackCode":"' + taskGridTrackCode + '","LiSeq":"' + $scope.LineItemSeq + '","blockSeq":"' + taskGridId + '","action":"I"}');
        $scope.UnblockData.fetch(function () {
            $scope.UnblockData.pushUpdate(unblockTaskObj);
        })
    }
     
    function CalculateAuditedRateUnitsForComplianceCodes(SelectedCompCodes, taskGridUnits) {
        var SelectedlstCompCode = [];
        SelectedlstCompCode = SelectedCompCodes.split(',');
     
        $.ajax({
            url: getComplianceCodesAPI,
            data: {
                iEnvId: profileData.EnvId,
                invoiceId: $scope.InvId,
                CurrentPhaseCode: $scope.PhaseCode
     
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.CCDatasource = result;
     
                if (SelectedlstCompCode != "" && SelectedlstCompCode != undefined && SelectedlstCompCode.length > 0) {
                    var CCData = $.grep($scope.CCDatasource, function (obj) {
                        return SelectedlstCompCode[0] == obj.ComplianceCd
                    });
                }
     
                if (SelectedlstCompCode.length == 0) {
                    $scope.NewUnblockedAuditedRate = $scope.ORate;
                    $scope.NewUnblockedAuditedUnit = taskGridUnits;
                }
                else {
                    $scope.NewUnblockedAuditedRate = CCData[0].MaxRate == "N/A" ? $scope.ORate : (CCData[0].MaxRate < $scope.ORate ? CCData[0].MaxRate : $scope.ORate);
                    $scope.NewUnblockedAuditedUnit = CCData[0].MaxUnits == "N/A" ? taskGridUnits : CCData[0].MaxUnits;
                }
     
            }, error: function (result) {
            }
        });
    }
     
    $scope.UnblockSaveChanges = function () {
        var elements = $('.notValidated');
        if (elements.length == 0) {
            $scope.UnblockSave('Unblock');
        }
    } */

    $scope.UnblockSave = function (passData) {
        var UnblockData;
        var gridElement = $("#PanelLineItemGrid");
        kendo.ui.progress(gridElement, true);
        var UnblockData = JSON.stringify($scope.UnblockData._data);
        //$scope.UnblockData.fetch(function () {
        //    UnblockData = JSON.stringify(this.data());
        //})

        $.ajax({
            url: updateUnblokLineItemsAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iEmpId: localStorageService.get("userProfileData").EmployeeId,
                iInvoiceId: $scope.InvId,
                xComponent: $scope.PhaseCode,
                lineitemInfo: UnblockData
            },
            dataType: "json",
            success: function (result) {
                $scope.FilterSearchActualValues();
                //$scope.FilterSearchSelectedValues();
                $scope.GetOneLineItemAPI(passData);
                //$scope.RefreshGrid();
                $scope.lineItemEdit = false;
                $scope.UnblockShow = false;
                $scope.btnUnblockSave = true;
                $scope.PageRequired = true;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                var rows = $("#PanelLineItemGrid").data("kendoGrid").items();
                $(rows).each(function () {
                    var index = $(this).index() + 1;
                    $($(this).find(".label-tmpl")[0]).text(index);
                });

                var countUnblock = 1;
                var updatedDataItem = $("#PanelLineItemGrid").data("kendoGrid").dataSource.data();
                $.each(updatedDataItem, function (key, val) {
                    val.Index = countUnblock;
                    countUnblock++;
                });
            }
        });
    }

    $scope.UnblockCancel = function () {
        $scope.lineItemEdit = true;
        $scope.UnblockShow = false;
        $scope.PageRequired = false;
        $scope.btnUnblockSave = true;
        $scope.LineItemCancel();
    }

    $scope.Timekeeper = function () {
        alert("timekeeper");
    }
    $scope.LineItemExpansion = function () {
        alert("LineItem Expansion");
    }
    $scope.InvoiceNotes = function () {
        alert("Invoice Notes");
    }
    $scope.NotificationLetter = function () {
        alert("Notification Letter");
    }

    $scope.ComplianceCode = function () {
        $scope.showcclists = true;

        $("#cclistView").kendoListView({
            template: kendo.template($("#ccodetemplate").html()),
            dataSource: {
                data: [
                    {
                        code: "GNC-100"
                    },
                    {
                        code: "FR-12"
                    }
                ],
                schema: {
                    model:
                    {
                        fields: {
                            code: {
                                type: "string"
                            }
                        }
                    }
                }
            }
        });
    }
    var lstTrackcode = [];
    $scope.TrackCodeClose = function () {
        var SelectedTrackcodes = localStorageService.get("SelectedTrkCodes");
        if (SelectedTrackcodes != null && SelectedTrackcodes.length != 0) {
            $.each(SelectedTrackcodes, function (index, item) {
                LineItemTrkCodeAry.push({
                    code: item.TrackCd
                });
                AppliedTrkCodeAry.push(item.TrackCd);
            });
            localStorageService.add("AppliedTrkCodeAry", AppliedTrkCodeAry);
            $scope.showtrkclists = true;
            $("#trkclistView").kendoListView({
                template: kendo.template($("#trkcodetemplate").html()),
                dataSource: {
                    data: LineItemTrkCodeAry,
                    schema: {
                        model:
                        {
                            fields: {
                                code: {
                                    type: "string"
                                }
                            }
                        }
                    }
                }
            });
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        //if ($("#dialogTrackCode") !== undefined && $("#dialogTrackCode").data("kendoWindow")) {
        //    var dialogInvoiceSort = $("#dialogTrackCode").data("kendoWindow");
        //    dialogInvoiceSort.destroy();
        //    $("<div id='dialogTrackCode'></div>").insertAfter("#dialogCompCode");
        //}
    }

    $scope.TrackCodePopup = function () {
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadTrackCodeScreen/" + "LineItems," + $scope.InvId + "," + $scope.MatId;
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/TrackCode.html?POPUP=true";
        var Params = {
            'LineItems': 'LineItems',
            'InvId': $scope.InvId,
            'MatId': $scope.MatId
        }
        commonLssService.setPopupParameters(Params);
        commonLssService.showInModalWindow($("#dialogTrackCode"), $scope.dialogTrackCode, "Track Codes", _url, $(window).width() - 255 + "px", $(window).height() - 250 + "px", null, $scope.TrackCodeClose);
    }

    function TKHistoryPopup(e) {
        e.preventDefault();
        var row = $(this).closest("tr");
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        var dataItem = grid.dataItem(row);
        SelectedLineItem = dataItem;

        var selectedGridCell = grid.current().index();
        var rowInd = $(grid.current().closest('tr')[0])[0].rowIndex;

        if (selectedGridCell !== 10 && selectedGridCell !== 13 && selectedGridCell !== 23 && selectedGridCell !== 17 && selectedGridCell !== 14 && selectedGridCell !== 18) {
            if ($scope.PhaseCode == 'IRE') { selectedGridCell = 14; } else { selectedGridCell = 10; }
        }

        if (dataItem.ReviewedInd !== "undefined" && dataItem.ReviewedInd === "N") {
            RedrawGridRowForReview(dataItem);
            $.ajax({
                url: updateLineItemReviewInd,
                data: {
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    invoiceId: dataItem.InvoiceId,
                    liSeq: dataItem.LiSeq,
                    blockSeq: dataItem.BlockSeq
                },
                dataType: "json",
                async: true,
                success: function (result) {
                }
            });
        }


        $.ajax({
            url: getTimeKeeperHistoryAPI,
            async: false,
            cache: false,
            method: 'GET',
            dataType: "json",
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: dataItem.InvoiceId,
                listSeq: dataItem.LiSeq,
                blockSeq: dataItem.BlockSeq
            },
            success: function (data) {
                if (data != null && data.length < 1) {
                    bootbox.alert({
                        message: "No Timekeeper history is available", title: $scope.Labels.MsgTitle
                    });
                    return false;
                }
                else {
                    var lineItemInfoHelp = dataItem.InvoiceId + "." + dataItem.LiSeq + "." + dataItem.BlockSeq;
                    localStorageService.add("lineItemInfo", lineItemInfoHelp);
                    //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/TimeKeeperHistory/"; //?InvoiceId=" + dataItem.InvoiceId + "&LiSeq=" + dataItem.LiSeq + "&BlockSeq=" + dataItem.BlockSeq + "&TkCode=" + dataItem.Timekeeper;
                    //showInModalWindow($("#dialogTKHistory"), $scope.Labels.TimeKeeperTitle, _url, $(window).width() - 440 + "px", $(window).height() - 500 + "px", null, null);

                    var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/TimeKeeperHistory.html?POPUP=true";
                    commonLssService.showInModalWindow($("#dialogTKHistory"), $scope.dialogTKHistory, $scope.Labels.TimeKeeperTitle, _url, $(window).width() - 255 + "px", $(window).height() - 200 + "px", null, $scope.onTKHistoryPopupClose);

                }
            }

        });
    };

    $scope.onTKHistoryPopupClose = function () {
        //$scope.RefreshGrid();
        $scope.GetOneLineItemAPI();
    }

    $scope.OnChangeShowSubtotal = function () {
        var SelectedLineItem = $.grep(Lineitems, function (e) {
            return e.LiSeq == $scope.LineItemSeq && e.BlockSeq == $scope.BlkSeq;
        });
        var SelectedLineItemNotice = $.grep(Lineitems, function (e) {
            return e.LiSeq == $scope.LineItemSeq && e.BlockSeq == $scope.BlkSeq;
        });
        var SubtotalData = SelectedLineItem[0].SubTotals;
        var typecode = SelectedLineItem[0].TypeCode;
        var subtotalDescription;
        var UnitTitle;
        var AuditedUnitTitle;
        var AmountTitle;
        var AuditedAmountTitle;

        if ($scope.PhaseCode === "ANA" || $scope.PhaseCode === "RVW") {
            UnitTitle = $scope.Labels.AnalysisUnitsTitle;
            AuditedUnitTitle = $scope.Labels.AnalysisAuditedUnitTitle;
            AmountTitle = $scope.Labels.AnalysisAmountTitle;
            AuditedAmountTitle = $scope.Labels.AnalysisAuditedAmountTitle;
        }
        else if ($scope.PhaseCode === "RES") {
            UnitTitle = $scope.Labels.ResolutionUnitsTitle;
            AuditedUnitTitle = $scope.Labels.ResolutionAuditedUnitTitle;
            AmountTitle = $scope.Labels.ResolutionAmountTitle;
            AuditedAmountTitle = $scope.Labels.ResolutionAuditedAmountTitle;
        }
        else {
            UnitTitle = $scope.Labels.ReconUnitsTitle;
            AuditedUnitTitle = $scope.Labels.ReconAuditedUnitTitle;
            AmountTitle = $scope.Labels.ReconAmountTitle;
            AuditedAmountTitle = $scope.Labels.ReconAuditedAmountTitle;
        }
        if (typecode == "F") {
            subtotalDescription = $scope.Labels.FeesSubtotalDesc;
        }
        else {
            subtotalDescription = $scope.Labels.ExpensesSubtotalDesc;
        }
        if (SubtotalData.length > 0) {
            $("#SubTotalgrid").kendoGrid({
                dataSource: {
                    data: SubtotalData,
                    schema: {
                        model: {
                            fields: {

                                Units: {
                                    type: "string"
                                },
                                AuditedUnits: {
                                    type: "string"
                                },
                                Amount: {
                                    type: "string"
                                },
                                AuditedAmount: {
                                    type: "string"
                                }
                            }
                        }
                    },
                },
                noRecords: true,
                columns: [
                    {
                        field: "",
                        groupable: false,
                        template: ($scope.PhaseCode === "ANA" || $scope.PhaseCode === "RVW") ? subtotalDescription : $scope.Labels.SubtotalDesc1 + " #= ReductionTypeCode # " + $scope.Labels.SubtotalDesc2 + " #= ComplianceCode # ",
                        title: ""

                    },

                    {
                        field: "Units",
                        groupable: false,
                        title: UnitTitle,
                        width: 100
                    }, {
                        field: "AuditedUnits",
                        groupable: false,
                        title: AuditedUnitTitle,
                        width: 100
                    }, {
                        field: "Amount",
                        groupable: false,
                        title: AmountTitle,
                        width: 100
                    }, {
                        field: "AuditedAmount",
                        groupable: false,
                        title: AuditedAmountTitle,
                        width: 100
                    }
                ]

            });
        }
        else {
            $("#SubTotalgrid").html($scope.Labels.NoSubtotalRecord);
        }

    }



    $scope.UpdateAmtUnits = function () {

        if ($scope.PhaseCode === "IRE") {
            var reconRate = $("#txtReconRate").val();
            var reconUnit = $("#txtReconUnits").val();
            if (eval(reconRate) > eval($scope.ORate)) {
                $scope.result = true;
                $("#lblconfirm").text("Reconsideration Rate cannot be greater than Orignal Rate");
                $('#lblconfirm').css("color", "red");
            }
            else {
                if (eval(reconUnit) > eval($scope.OUnits)) {
                    $scope.result = true;
                    $("#lblconfirm").text("Reconsideration Unit cannot be greater than Orignal Unit");
                    $('#lblconfirm').css("color", "red");
                }
                else {
                    $.ajax({
                        url: updateLineItems_RCO,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            employeeId: localStorageService.get("userProfileData").EmployeeId,
                            invoiceId: $scope.InvId,
                            liSeq: $scope.LineItemSeq,
                            blockSeq: $scope.BlkSeq,
                            reconRate: reconRate,
                            reconUnits: reconUnit
                        },
                        dataType: "json",
                        cache: false,
                        success: function (result) {
                            $scope.RefreshGrid();
                            $scope.result = true;
                            $("#lblconfirm").text("Data saved successfully");
                            $('#lblconfirm').css("color", "green");
                        }
                    });
                }
            }
        }
        else {
            var audRate = 0;
            var audUnits = 0;
            var finalRate = 0;
            var finalUnits = 0;
            var isProceed = false;

            if ($scope.PhaseCode === "RES") {
                finalRate = $("#txtFinalRate").val();
                finalUnits = $("#txtFinUnits").val();
                if (eval(finalRate) > eval($scope.ORate)) {
                    $scope.result = true;
                    $("#lblconfirm").text("Final Rate cannot be greater than Original Rate");
                    $('#lblconfirm').css("color", "red");
                }
                else {
                    var finalAmt = eval(finalRate) * eval(finalUnits);
                    if (finalAmt > eval($scope.OAmount)) {
                        $scope.result = true;
                        $("#lblconfirm").text("It is permissible to have Final units that are greater than the original units. However, this cannot result in an amount that is greater than the original amount. If this operation were to continue the final amount would be:" + finalAmt);
                        $('#lblconfirm').css("color", "red");
                    }
                    else {
                        isProceed = true;
                    }
                }
            }
            else {
                audRate = $("#txtAudRate").val();
                audUnits = $("#txtAudUnits").val();
                if (eval(audRate) > eval($scope.ORate)) {
                    $scope.result = true;
                    $("#lblconfirm").text("Audited Rate cannot be greater than Original Rate");
                    $('#lblconfirm').css("color", "red");
                }
                else {
                    var audAmt = eval(audRate) * eval(audUnits);
                    if (audAmt > eval($scope.OAmount)) {
                        $scope.result = true;
                        $("#lblconfirm").text("It is permissible to have audited units that are greater than the original units. However, this cannot result in an amount that is greater than the original amount. If this operation were to continue the audited amount would be:" + audAmt);
                        $('#lblconfirm').css("color", "red");
                    }
                    else {
                        isProceed = true;
                    }
                }
            }

            if (isProceed) {
                $.ajax({
                    url: updateLineItems,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        invoiceId: $scope.InvId,
                        rate: $scope.ORate,
                        units: $scope.OUnits,
                        narrative: $scope.Narrative,
                        auditedRate: audRate,
                        finalRate: finalRate,
                        auditedUnits: audUnits,
                        finalUnits: finalUnits,
                        liSeq: $scope.LineItemSeq,
                        blockSeq: $scope.BlkSeq,
                        action: "U",
                        phaseCode: $scope.PhaseCode
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        $scope.RefreshGrid();
                        $scope.result = true;
                        $("#lblconfirm").text("Data saved successfully");
                        $('#lblconfirm').css("color", "green");
                    }
                });
            }
        }
    }


    $("#txtAudRate").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $("#txtAudUnits").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $("#txtFinalRate").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $("#txtFinUnits").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $("#txtReconRate").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $("#txtReconRate").keypress(function (e) {
        if (e.which != 8 && e.which != 0 && e.which != 46 && (e.which < 48 || e.which > 57)) {
            return false;
        }
    });

    $scope.GetOneLineItemAPI = function (passData, result) {
        function successCallback(result) {
            var mygrid = $("#PanelLineItemGrid").data("kendoGrid");

            if (result !== undefined && result.LineItems.length == 0) {

                var rowInd = $(mygrid.current().closest('tr')[0])[0].rowIndex;
                var RemoveLineitem = $("#PanelLineItemGrid").data("kendoGrid").tbody.find("tr[data-uid='" + SelectedLineItem.uid + "']");
                if (RemoveLineitem !== undefined)
                    mygrid.removeRow(RemoveLineitem);

                $scope.cdb();
                var gridElement = $("#PanelLineItemGrid");
                kendo.ui.progress(gridElement, false);
                HighlightGridRow(rowInd - 1, 'Down', 0, 0, 0, 0);
                mygrid.editCell(mygrid.tbody.find("tr").eq(rowInd).find("td").eq(10));
                mygrid.closeCell();
                $(mygrid.tbody.find("tr").eq(rowInd).find("td").eq(10)).closest("table").focus();
                return;
            }

            if (pData != 'Unblock') {
                var keys = Object.keys(result.LineItems[0]);
                var resUpdate = result.LineItems[0];
                angular.forEach(mygrid.dataSource.data().filter(obj => obj.Id == ((localStorageService.get("IsFRCodeAdded") == "Y") ? $scope.AddedFRCodeNoticeLI.Id : SelectedLineItem.Id)), function (val, key) {
                    angular.forEach(keys, function (value, k) {
                        if (value == "ComplianceCodes" || value == "TrackCodes" || value == "lstCompCodes" || value == "lstTrackCodes") {
                            $scope.listSingleRowRefreshOptions.dataSource.data(resUpdate[value]);
                            val[value] = $scope.listSingleRowRefreshOptions.dataSource.data();
                        }
                        else {
                            if (value == "Index") {

                                val[value] = idx;
                            } else if (resUpdate[value] != undefined)
                                val[value] = resUpdate[value];
                        }
                    });
                });
            }

            if (pData == 'Reblock') {

                var MatchingLIseqRows = [];
                MatchingLIseqRows = $.grep(mygrid.dataSource.data(), function (item, index) {
                    if (item.InvoiceId == SelectedLineItem.InvoiceId && item.LiSeq == SelectedLineItem.LiSeq && item.BlockSeq != '0') {
                        return item.uid;
                    }
                });

                if (MatchingLIseqRows != undefined && MatchingLIseqRows.length > 0) {
                    for (var i = 0; i < MatchingLIseqRows.length; i++) {
                        angular.forEach(mygrid.dataSource.data(), function (item, index) {
                            var xRow = $("#PanelLineItemGrid").data("kendoGrid").tbody.find("tr[data-uid='" + MatchingLIseqRows[i].uid + "']");
                            mygrid.removeRow(xRow);
                        })
                    }
                }
            }

            if (pData == 'Unblock') {
                var i;
                var j = 0;
                var idxVal = 0;
                var RemoveRow = $("#PanelLineItemGrid").data("kendoGrid").tbody.find("tr[data-uid='" + SelectedLineItem.uid + "']");
                for (var b = 0; b < mygrid.dataSource.data().length; b++) {
                    if (mygrid.dataSource.data()[b].LiSeq == SelectedLineItem.LiSeq) {
                        idxVal = b;
                        break;
                    }
                }

                for (i = 0; i < result.LineItems.length; i++) {
                    //mygrid.dataSource.data().push(result.LineItems[i]);
                    mygrid.dataSource.data().splice(idxVal, 0, result.LineItems[i]);
                }
                mygrid.removeRow(RemoveRow);
                var count = 0;
                angular.forEach(mygrid.dataSource.data().filter(obj => obj.LiSeq == SelectedLineItem.LiSeq && obj.InvoiceId == SelectedLineItem.InvoiceId), function (val, key) {
                    if (unblockfirstLi == undefined || unblockfirstLi == null) {
                        unblockfirstLi = $("#PanelLineItemGrid").data("kendoGrid").tbody.find("tr[data-uid='" + val.uid + "']");
                    }
                    var resUpdate = result.LineItems[key];
                    var keys = Object.keys(result.LineItems[key]);

                    angular.forEach(keys, function (value, k) {
                        if (value == "ComplianceCodes" || value == "TrackCodes" || value == "lstCompCodes" || value == "lstTrackCodes") {
                            $scope.listSingleRowRefreshOptions.dataSource.data(resUpdate[value]);
                            val[value] = $scope.listSingleRowRefreshOptions.dataSource.data();
                        }
                        else {
                            if (value == "Index") {
                                val[value] = idx + count;
                                //   val[value] = idx;
                            } else if (resUpdate[value] != undefined)
                                val[value] = resUpdate[value];
                        }
                    });
                    count++;
                });
            }
            //$('#compcode').val('');
            if (pData != 'Unblock') {
                var row = $("#PanelLineItemGrid").data("kendoGrid").tbody.find("tr[data-uid='" + ((localStorageService.get("IsFRCodeAdded") == "Y") ? $scope.AddedFRCodeNoticeLI.uid : SelectedLineItem.uid) + "']");
                SelectedLineItem = mygrid.dataItem(row);

                if (row != undefined && row.length > 0) {
                    kendoFastReDrawRow($("#PanelLineItemGrid").getKendoGrid(), row);
                    $compile(row)($scope); //LSS-5760: Invoice notes screen not opening when copy and paste CC continuously
                }
                else
                    mygrid.refresh();
            }
            else {
                angular.forEach(mygrid.dataSource.data().filter(obj => obj.LiSeq == SelectedLineItem.LiSeq && obj.InvoiceId == SelectedLineItem.InvoiceId), function (val, key) {
                    setTimeout(function () {
                        var rowNew = $(mygrid.tbody.find("tr[data-uid='" + val.uid + "']"));
                        if (rowNew != undefined && rowNew.length > 0) {
                            kendoFastReDrawRow($("#PanelLineItemGrid").getKendoGrid(), rowNew);
                            //$scope.cdb();
                            $compile($("#PanelLineItemGrid").contents())($scope);
                        }
                    }, 2000);
                });
            }
            //console.log($('#compcode').val(''));
            //$('#compcode').val();

            gridRowIndex = localStorageService.get('rowIndex');
            gridCellIndex = localStorageService.get('cellIndex');

            if (pData !== 'Unblock') {
                if (gridRowIndex != null && gridCellIndex != null) {
                    $(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex)).closest("table").focus();
                    //mygrid.editCell(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(gridCellIndex));                
                }
            }

            if (pData == 'Reblock' || pData == 'Unblock') {
                if ((sessionStorage.getItem("SortingItemArray") || '') != '') {
                    var sortingArrayItem = JSON.parse(sessionStorage.getItem("SortingItemArray"));
                    mygrid.dataSource.sort(sortingArrayItem);
                }
                else {
                    var sortingArrayItem = JSON.parse(localStorageService.get("invoiceLISortList"));
                    mygrid.dataSource.sort({
                        field: sortingArrayItem.split('~')[0], dir: sortingArrayItem.split('~')[1]
                    });
                }
                //code to highlight the narrative cell for Unblock and reblock
                var currentselectedtd;
                if (pData == 'Reblock') {
                    var Reblockedrow = mygrid.tbody.find("tr[data-uid='" + SelectedLineItem.uid + "']");
                    gridRowIndex = Reblockedrow[0].rowIndex;
                    gridCellIndex = 16;
                    localStorageService.add('rowIndex', gridRowIndex);
                    localStorageService.add('cellIndex', 16);
                }
                mygrid.select(mygrid.tbody.find("tr").eq(gridRowIndex));
                mygrid.editCell(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(10));
                mygrid.closeCell();
                currentselectedtd = $(mygrid.current().closest('tr')[0]).find('td:eq(16)');
                mygrid.current(currentselectedtd);
                $(mygrid.tbody.find("tr").eq(gridRowIndex).find("td").eq(16)).closest("table").focus();

            }

            ////LSS-5760 - Commented below line.
            //if (pData != 'Unblock')
            //    $scope.cdb();

            var gridElement = $("#PanelLineItemGrid");
            kendo.ui.progress(gridElement, false);
        }

        var idx = (localStorageService.get("IsFRCodeAdded") == "Y") ? $scope.AddedFRCodeNoticeLI.Index : SelectedLineItem.Index;
        var unblockfirstLi;

        if (result != undefined && result != null) {
            successCallback(result);
            return;
        }

        //var tArr = []; //Unused variable
        var pData = passData;

        var x = $scope.GetSearchData();
        x.IsSingleRowRefresh = "Y";
        x.isUnblock = (passData == 'Unblock' || passData == 'Reblock') ? "Y" : "N";
        if (localStorageService.get("IsFRCodeAdded") == "Y") {
            x.iInvoiceId = $scope.AddedFRCodeNoticeLI.Id;
            x.UnblockId = $scope.AddedFRCodeNoticeLI.Id.substring(0, $scope.AddedFRCodeNoticeLI.Id.lastIndexOf('.'));
        }
        else {
            x.iInvoiceId = SelectedLineItem.Id;
            x.UnblockId = SelectedLineItem.Id.substring(0, SelectedLineItem.Id.lastIndexOf('.'));
        }
        x.endRec = 50 * (($scope.currentPageVal || 1) - 1);
        x.pageSize = 50;
        $.ajax({
            url: geLineitemsForSearchAPI,
            type: 'POST',
            contentType: "application/json",
            data: JSON.stringify(x),
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                successCallback(result);
            },
            error: function (result) {
            }
        });
    }

    function kendoFastReDrawRow(grid, row) {
        var dataItem = grid.dataItem(row);

        var rowChildren = $(row).children('td[role="gridcell"]');

        for (var i = 0; i < grid.columns.length; i++) {

            var column = grid.columns[i];
            var template = column.template;
            var cell = rowChildren.eq(i);

            if (template !== undefined) {
                var kendoTemplate = kendo.template(template);

                // Render using template
                cell.html(kendoTemplate(dataItem));
            } else {
                var fieldValue = dataItem[column.field];

                var format = column.format;
                var values = column.values;

                if (values !== undefined && values != null) {
                    // use the text value mappings (for enums)
                    for (var j = 0; j < values.length; j++) {
                        var value = values[j];
                        if (value.value == fieldValue) {
                            cell.html(value.text);
                            break;
                        }
                    }
                } else if (format !== undefined) {
                    // use the format
                    cell.html(kendo.format(format, fieldValue));
                } else {
                    // Just dump the plain old value
                    cell.html(fieldValue);
                }
            }
        }
    }

    $scope.RefreshGridPager = function () {
        $scope.PanelLineItemGridOptions.dataSource.read();
        //$scope.PanelLineItemGridOptions.dataSource.page($scope.currentPageVal);
    }
    $scope.RefreshGrid = function () {
        $scope.MainGridReadByGroup();
        $scope.PanelLineItemGridOptions.dataSource.page($scope.currentPageVal);
    }
    function GetComplainceCode(container, options) {
        $scope.litype = options.model.TypeCode;
        var SelectedValue = options.model.lstCompCodes;
        var invoiceid = options.model.InvoiceId;
        var compCodeArray = options.model.ComplianceCodes.toJSON();
        var compCodes = "";
        var MatterUsedCodes = [];
        MatterUsedCodes = $scope.UsedCodes.filter(function (obj) {
            return obj.includes(invoiceid + "#")
        });
        var mUsedCodes = [];
        if (MatterUsedCodes.length > 0)
            mUsedCodes = MatterUsedCodes[0].split('#')[1].split(',');
        $.each(compCodeArray, function (index, item) {
            var sPREimage = '';
            if (compCodeArray[index].Phase === "PRE") {
                sPREimage = "<img style='width:9px;' src='Content/images/appicons/LineItemsPreIcon.gif'>&nbsp;&nbsp;&nbsp;";
            }

            if ($scope.ShowBoldFont && mUsedCodes.includes(compCodeArray[index].Code)) {
                compCodes = compCodes + "<div class='divCCclass' id='" + compCodeArray[index].Code + options.model.LiSeq + "'>";
                compCodes = compCodes + "<div id='divCompCode' style='font-weight: bolder' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd
                compCodes = compCodes + "</div></div>";
            }
            else {
                compCodes = compCodes + "<div class='divCCclass' id='" + compCodeArray[index].Code + options.model.LiSeq + "'>";
                compCodes = compCodes + "<div id='divCompCode' style='font-weight: lighter' title='" + compCodeArray[index].Description + "'>" + sPREimage + compCodeArray[index].ComplianceAndReTypeCd
                compCodes = compCodes + "</div></div>";
            }
        });

        var pasteString = '';
        if ($scope.copyCompCodeValue != null) {
            pasteString = "<button class='menubar-small-btn input-group-addon' id='pasteIcon'  style='width:15%;padding:3.5px 0px !important' ng-click='pasteCompcode($event)'>" +
                "<i class='glyphicon glyphicon-paste' style='font-size: 11px; padding-left: 2px;'></i></button>";
        }
        $("<div class='input-group' style='display: flex;'>" +
            "<input id='compcode' autocomplete='off' type='text' name='compcode' class='form-control' style='width:81%' invoiceid='" + invoiceid +
            "'  ng-enter='addCompcode(" + invoiceid + ", true" + ")' placeholder='Comp Code'>" +
            //"<span class='input-group-addon' invoiceid='" + invoiceid + "'  ng-click='addCompcode(" + invoiceid + ")'>" +
            // "<i class='glyphicon glyphicon-plus' ></i></span>" +
            "<button class='menubar-small-btn input-group-addon' invoiceid='" + invoiceid + "' style='width:15%;padding:5px 0px !important;font-size: 13px;'  ng-click='addCompcode(" + invoiceid + ")'>" +
            "<i class='mdi mdi-plus' ></i></button>" +

            pasteString +
            "</div>" + compCodes)
            .appendTo(container);
        //setTimeout(function () {
        //    $('#compcode').val('');
        //});
    }

    $scope.callprimarydelate = function (e) {
        $('.compcodeclass').not($(e.target).find('div')).hide();
        $(e.target).find('div').toggle('900');
        e.stopImmediatePropagation();
    };
    // LSS-10341 - Fix
    function removeDuplicates(arr) {
        let unique = arr.reduce(function (acc, curr) {
            if (!acc.includes(curr.trim()))
                acc.push(curr.trim());
            return acc;
        }, []);
        return unique;
    }

    $scope.addCompcode = function (invoiceid, isEnter) {
        $scope.ShowComplianceErrorMsg = false;
        $scope.ShowDuplicateErrorMsg = false;
        if ($scope.compcodeDatasource != null && invid == invoiceid && lit == $scope.litype) {
            $.each($scope.compcodeDatasource, function (index, item) {
                item.ExistsIndicator = "N";
                $.grep(SelectedLineItem.ComplianceCodes, function (obj) {
                    if (obj.Code === item.Code) {
                        obj.Phase = $scope.PhaseCode;
                        item.ExistsIndicator = "Y";
                        item.PrimaryInd = obj.PrimaryInd;
                    }
                });
            });
        } else {
            $.ajax({
                url: getComplianceCodesForViewAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: invoiceid,
                    lineItemType: $scope.litype,
                    phase: $scope.PhaseCode
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $.each(result, function (index, item) {
                        item.ExistsIndicator = "N";
                        $.grep(SelectedLineItem.ComplianceCodes, function (obj) {
                            if (obj.Code === item.Code) {
                                obj.Phase = $scope.PhaseCode;
                                item.ExistsIndicator = "Y";
                                item.PrimaryInd = obj.PrimaryInd;
                            }

                        });
                    });
                    $scope.sopsPrimaryInd = result[0].PrimaryInd;
                    $scope.compcodeDatasource = result;
                    invid = invoiceid;
                    lit = $scope.litype;

                }, error: function (result) {
                    //  alert(result);
                }
            });
        }

        var compval = $("#compcode").val().toUpperCase();
        if (compval.length > 0) {
            var complianceCodes = compval.split(',');
            complianceCodes = removeDuplicates(complianceCodes);
            var compcodeDatasource = $scope.compcodeDatasource;

            if (complianceCodes.length === 1 && complianceCodes[0].slice(0, 1) === '-') {
                var cclocal = complianceCodes[0].substring(1);
                var ccarray = cclocal.split(',');
                if (!CheckArrayDuplicate(ccarray, SelectedLineItem.ComplianceCodes, 'Code')) {
                    DeleteCompCode(cclocal);
                }
                else {
                    $scope.ShowComplianceErrorMsg = true;
                }
            }

            if (complianceCodes.length > 0 && $scope.compcodeDatasource.length > 0) {
                if (!CheckArray(complianceCodes, compcodeDatasource, 'Code', $scope.PhaseCode)) {
                    $scope.ShowComplianceErrorMsg = true;
                    $scope.ComplianceCodeValue = complianceCodes;
                    var input = $('#compcode');
                    input.select();
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
                else {
                    $scope.ShowComplianceErrorMsg = false;
                }
                if (!CheckArrayDuplicate(complianceCodes, SelectedLineItem.ComplianceCodes, 'Code')) {
                    $scope.ShowDuplicateErrorMsg = true;
                    $scope.DuplicateCodeValue = complianceCodes;
                    var input = $('#compcode');
                    input.select();
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
                else {
                    $scope.ShowDuplicateErrorMsg = false;
                }

                if ($scope.ShowComplianceErrorMsg == false && $scope.ShowDuplicateErrorMsg == false) {
                    var SelectedCCValue = $scope.compcodeDatasource.filter(function (obj) {
                        return obj.Code == complianceCodes;
                    });
                    if (complianceCodes.length > 1) {
                        $.each(complianceCodes, function (index, item) {
                            $.each($scope.compcodeDatasource, function (index, itemVals) {
                                if (itemVals.Code == item.trim())
                                    SelectedCCValue.push(itemVals);
                            });
                        });
                    }
                    if (SelectedCCValue.length > 0) {
                        $.each(SelectedLineItem.ComplianceCodes, function (index, item) {
                            SelectedCCValue.push(item);
                        });
                        $scope.SaveCompfromTextbox(SelectedCCValue);
                    }
                }
            }
            else {
                $scope.ShowComplianceErrorMsg = false;
                $scope.ShowDuplicateErrorMsg = false;
            }
        }
        else {
            $scope.ShowComplianceErrorMsg = false;
            $scope.ShowDuplicateErrorMsg = false;
            $scope.compcodegridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Grid Export', 'compcodegrid'));// load Report
            $scope.Loadcompcodegrid = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        options.success($scope.compcodeDatasource);
                    },
                },
                pageSize: $scope.compcodegridOptions.pageable.pageSize,
                requestStart: function (e) { //prevent grid navigation

                },
                change: function (e) {
                    $('tr').find('[type=checkbox]').prop('checked', false);
                    $('tr.k-state-selected').find('[type=checkbox]').prop('checked', true);

                },
                schema: {
                    model: {
                        fields: {
                            Code: {
                                editable: false, nullable: false
                            },
                            Description: {
                                editable: false, nullable: false
                            },
                            ReductionType: {
                                editable: false, nullable: false
                            },
                            MaxRate: {
                                editable: false, nullable: false
                            },
                            MaxUnits: {
                                editable: false, nullable: false
                            }
                        }
                    }
                }
            });
            $scope.compcodegridOptions.dataSource = $scope.Loadcompcodegrid;

            //$scope.compcodegridOptions.pageable = {
            //    pageSize: $scope.compcodegridOptions.pageable.pageSize,
            //    input: true,
            //    numeric: true,
            //    previousNext: true
            //};

            $scope.compcodegridOptions.columns = [
                {
                    template: '<input type="checkbox" autocomplete="off" class="checkbox" #=ExistsIndicator == "Y" ? checked="checked" :""#  #=ExistsIndicator == "Y" ? disabled="disabled" : "" #/>', width: "5%"
                },
                {
                    field: "Code", title: $scope.Labels.InvHomCompGrdCode, width: "11%"
                },
                {
                    field: "Description", title: $scope.Labels.InvHomCompGrdDesc, width: "35%", minScreenWidth: mobileWidth
                },
                {
                    field: "ReductionType", title: $scope.Labels.InvHomCompGrdRedType, width: "15%"
                },
                {
                    field: "MaxRate", title: $scope.Labels.InvHomCompGrdMaxRt, width: "11%",
                    template: function (dataItem) {
                        return (dataItem.UseMaxRateInd === "N" ? "N/A" : dataItem.MaxRate);
                    }
                },
                {
                    field: "MaxUnits", title: $scope.Labels.InvHomCompGrdMaxUnits, width: "11%",
                    template: function (dataItem) {
                        return (dataItem.UseMaxUnitsInd === "N" ? "N/A" : dataItem.MaxUnits);
                    }
                },


            ];

            $scope.compcodegridOptions.autoBind = true;

            // $scope.compcodegridOptions.height ="400px";
            $scope.compcodegridOptions.dataBound = function (e) {
                console.log(1);
                commonLssService.CheckGrid('LSS Compliance Code Grid Export', 'compcodegrid');
                var grid = this;
                var sel = $("input:checked", grid.tbody).closest("tr");
                sel.addClass("k-state-disabled");
                $(".checkbox").bind("change", function (e) {
                    $(e.target).closest("tr").toggleClass("k-state-selected");
                    var checked = this.checked,
                        row = $(this).closest("tr")
                    if (checked) {
                        //-select the row
                        row.addClass("k-state-selected");
                    } else {
                        //-remove selection
                        row.removeClass("k-state-selected");
                    }
                });

                if ($scope.PhaseCode != null && $scope.PhaseCode == 'RES' && $scope.isCompCodeGridFiltering == false) {
                    $scope.isCompCodeGridFiltering = true;
                    var compCodeData = this.dataSource.data();
                    $scope.ResPhaseFRCodes = [];
                    $scope.ResPhaseFRCodes = $.grep(compCodeData, function (obj) {
                        return (obj.ExistsIndicator === "Y" && obj.ReductionType === "FR");
                    });

                    var filters = this.dataSource.filter();
                    if (typeof filters !== 'undefined' && filters != null && typeof filters.filters !== 'undefined' && filters.filters.length > 0) {
                        var reduction = $.grep(filters.filters, function (obj) {
                            return (obj.field === "ReductionType" && obj.operator === "neq" && obj.value === "FR");
                        });
                        if (typeof reduction === 'undefined' || reduction.length == 0) {
                            filters.filters.push({
                                field: "ReductionType", operator: "neq", value: "FR"
                            });
                            this.dataSource.filter(filters.filters);
                        }
                    } else {
                        this.dataSource.filter([{
                            field: "ReductionType", operator: "neq", value: "FR"
                        }]);
                    }
                }
                $scope.isCompCodeGridFiltering = false;
            };
            $scope.modalInstance = $uibModal.open({
                animation: $scope.animationsEnabled,
                scope: $scope,
                templateUrl: 'Views/Invoice/InvoicePhasesLineItems/AddCompCodeInvoice.htm',
                size: 'lg',
                backdrop: 'static',
                keyboard: true
            });

        }

    }

    $scope.addTrackcode = function (invoiceid) {
        localStorageService.add("AddTrackInvoiceId", invoiceid);
        $scope.NewTrackCodeInfo = localStorageService.get("NewTrackCodeInfo");
        if ($scope.trackcodeDatasource != null && invid == invoiceid) {
            $.each($scope.trackcodeDatasource, function (index, item) {
                item.ExistsIndicator = "N";
                if ($scope.NewTrackCodeInfo != null) {
                    $.grep($scope.NewTrackCodeInfo, function (obj) {
                        if (obj.TRACK_CD === item.TrackCd) {
                            item.ExistsIndicator = "Y";
                        }
                    });
                }
                $.grep(SelectedLineItem.TrackCodes, function (obj) {
                    if (obj.TrackCd === item.TrackCd) {
                        item.ExistsIndicator = "Y";
                    }
                });
            });

        } else {
            $.ajax({
                url: getTrackCodeAPI,
                data: {
                    envId: profileData.EnvId,
                    invoiceIds: invoiceid
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $.each(result, function (index, item) {
                        item.ExistsIndicator = "N";
                        if ($scope.NewTrackCodeInfo != null) {
                            $.grep($scope.NewTrackCodeInfo, function (obj) {
                                if (obj.TRACK_CD === item.TrackCd) {
                                    item.ExistsIndicator = "Y";
                                }
                            });
                        }
                        $.grep(SelectedLineItem.TrackCodes, function (obj) {
                            if (obj.TrackCd === item.TrackCd) {
                                obj.Phase = $scope.PhaseCode;
                                item.ExistsIndicator = "Y";
                            }

                        });
                    });
                    $scope.trackcodeDatasource = result;
                    $scope.istrackcodesuccess = true;
                }
            });
        }
        var trackval = $("#Trackcode").val();
        if (trackval !== "" || typeof trackval !== 'undefined') {
            //    $scope.parentinvoiceid = invoiceid;
            //    $scope.trackcodegridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Grid Export', 'trackcodegrid'));// load Report
            //    $scope.Loadtrackcodegrid = new kendo.data.DataSource({
            //        transport: {
            //            read: function (options) {
            //                options.success($scope.trackcodeDatasource);
            //                localStorageService.add("TrackDetailPrint", $scope.trackcodeDatasource);
            //            },
            //        },
            //        pageSize: 10000,
            //        requestStart: function (e) { //prevent grid navigation

            //        },
            //        change: function (e) {
            //            $('tr').find('[type=checkbox]').prop('checked', false);
            //            $('tr.k-state-selected').find('[type=checkbox]').prop('checked', true);

            //        },
            //        schema: {
            //            model: {
            //                fields: {
            //                    TrackId: {
            //                        editable: false, nullable: false
            //                    },
            //                    TrackCd: {
            //                        editable: false, nullable: false
            //                    },
            //                    TrackCdDesc: {
            //                        editable: false, nullable: false
            //                    },
            //                }
            //            }
            //        }
            //    });
            //    $scope.trackcodegridOptions.dataSource = $scope.Loadtrackcodegrid;
            //    //


            //    $scope.trackcodegridOptions.columns = [
            //{
            //    template: '<input type="checkbox" class="checkbox" #=ExistsIndicator == "Y" ? checked="checked" :""#  #=ExistsIndicator == "Y" ? disabled="disabled" : "" #/>', width: "5%"
            //},
            //{
            //    field: "TrackCd", title: $scope.Labels.InvHomCompGrdCode, width: "11%"
            //},
            //{
            //    field: "TrackCdDesc", title: $scope.Labels.InvHomCompGrdDesc, width: "35%", template: kendo.template($('#trackCodeItemTemplate').html())
            //}
            //    ];

            //    $scope.trackcodegridOptions.autoBind = true;

            //    //  $scope.trackcodegridOptions.height = "264px";
            //    $scope.trackcodegridOptions.dataBound = function (e) {
            //        commonLssService.CheckGrid('LSS Track Code Grid Export', 'trackcodegrid');
            //        var Editid = localStorageService.get("EditedTrackId");
            //        localStorageService.add("EditedTrackId", '');


            //        var grid = this;
            //        var sel = $("input:checked", grid.tbody).closest("tr");
            //        var items = [];
            //        sel.find('a').attr('onclick', '')
            //        sel.addClass("k-state-disabled");

            //        $.each(grid.tbody.find('tr'), function () {
            //            var model = grid.dataItem(this);
            //            if (model.TrackId == Editid) {//some condition
            //                $('[data-uid=' + model.uid + ']').addClass('k-state-selected').find('[type=checkbox]').prop('checked', 'checked').focus();
            //            }
            //        });

            //        $(".checkbox").bind("change", function (e) {
            //            $(e.target).closest("tr").toggleClass("k-state-selected");
            //            var checked = this.checked,
            //            row = $(this).closest("tr")
            //            if (checked) {
            //                //-select the row
            //                row.addClass("k-state-selected");
            //            } else {
            //                //-remove selection
            //                row.removeClass("k-state-selected");
            //            }
            //        });


            //    }

            //    $scope.modalInstance = $uibModal.open({
            //        animation: $scope.animationsEnabled,
            //        scope: $scope,
            //        templateUrl: 'Views/Invoice/InvoicePhasesLineItems/AddTrackCodeInvoice.htm',
            //        size: 'md',
            //        backdrop: 'static',
            //        keyboard: true
            //        //windowClass: 'large-Modal',

            //    });

            //}


            //else {
            var remove = false;
            if (trackval < 0) {
                remove = true;
                trackval = trackval.replace('-', '');
            }
            var addedtrackcode = SelectedLineItem.TrackCodes.filter(function (obj) {
                return obj.TrackCd == trackval;
            });
            if (remove) {
                if (addedtrackcode.length > 0) {

                    var gridElement = $("#PanelLineItemGrid");
                    var row;
                    kendo.ui.progress(gridElement, true);
                    localStorageService.add("cellIndex", gridElement.data("kendoGrid").current().index());
                    try {
                        localStorageService.add("rowIndex", gridElement.data("kendoGrid").current().closest('tr').rowIndex);
                        row = gridElement.data("kendoGrid").current().closest('tr');
                    }
                    catch (err) {
                        localStorageService.add("rowIndex", gridElement.data("kendoGrid").current().closest('tr')[0].rowIndex);
                        row = gridElement.data("kendoGrid").current().closest('tr');
                    }

                    SelectedCCValue = [];

                    //var grid = $("#PanelLineItemGrid").data("kendoGrid");
                    SelectedLineItem = gridElement.data("kendoGrid").dataItem(row);
                    SelectedLineItemNotice = gridElement.data("kendoGrid").dataItem(row);


                    SelectedCCValue = SelectedLineItem.TrackCodes;
                    var SelectedCCValue = SelectedCCValue.filter(function (obj) {
                        return obj.TrackCd != trackval;
                    });

                    FillTrackCodeInfo(SelectedCCValue);
                    FillLineItemObjectForUpdate("TrackCode", null, null);
                    $scope.SavePanelLineDetails("TrackCodes", null, null);
                }
                else {
                    //console.log("The following Code is not on the Line Item: " + trackval);
                    $scope.IsInvalidTrackCode = true;
                    $scope.ShowDuplicateErrorMsg = true;
                    $scope.DuplicateCodeValue = "-" + trackval;
                    var input = $('#Trackcode');
                    input.select();
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            }
            else {
                if (addedtrackcode.length > 0) {
                    $scope.IsInvalidTrackCode = true;
                    $scope.ShowDuplicateErrorMsg = true;
                    $scope.DuplicateCodeValue = trackval;
                    var input = $('#Trackcode');
                    input.select();
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
                else {
                    var SelectedtrackValue = $scope.trackcodeDatasource.filter(function (obj) {
                        return obj.TrackCd == trackval;
                    });
                    if (SelectedtrackValue.length > 0) {
                        $.each(SelectedLineItem.TrackCodes, function (index, item) {
                            SelectedtrackValue.push(item);
                        });
                        $scope.SavetrackfromTextbox(SelectedtrackValue);
                    }
                    else {
                        $scope.IsInvalidTrackCode = true;
                        $scope.ShowComplianceErrorMsg = true;
                        $scope.ComplianceCodeValue = trackval;
                        var input = $('#Trackcode');
                        input.select();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }


                    }
                }
            }

        }
    }

    $scope.closePopup = function () {
        localStorageService.add("NewTrackCodeInfo", null);
        if ($scope.modalInstance)
            $scope.modalInstance.close();
    };

    $scope.SaveCompfromTextbox = function (items) {
        var selectedCompCodes = items;
        $scope.selectedCompCodesscope = selectedCompCodes;
        $scope.TrackCodes = null;
        FillCompCodeInfo(selectedCompCodes);
        FillLineItemObjectForUpdate("CompCode", null, null);
        //setTimeout(function () {

        $scope.SavePanelLineDetails("ComplianceCodes", null, null);

        if ($scope.ShowNotificationPopup && $scope.CommentEditInd === 'Y')
            $scope.showNotificationLetter();
        //});
    };

    $scope.SavetrackfromTextbox = function (items) {
        var selectedTrackCodes = items;
        FillTrackCodeInfo(selectedTrackCodes);
        FillLineItemObjectForUpdate("TrackCode", null, null);

        //setTimeout(function () {
        $scope.SavePanelLineDetails("TrackCodes", null, null);
        //});
    };

    $scope.Savecomp = function () {
        var ischeck = 0;
        var grid = $("#compcodegrid").data("kendoGrid");
        // Get selected rows
        var sel = $("input:checked", grid.tbody).closest("tr");
        var Isvalid = false;
        if (sel.length >= 0) {
            for (var a = 0; a < sel.length; a++) {
                if ($(sel[a]).hasClass('k-state-disabled') == true) {
                    valid = false;
                    ischeck = 0;
                }
                else {
                    valid = true;
                    ischeck = 1;
                    break;
                }
            }
        }
        if (valid == false || ischeck == 0) {
            //bootbox.dialog({
            //    message: "No Compliance Code Selected.",
            //    title: "Information"
            //});

            showLssNotification('Info', "No Compliance Code Selected.", 'error');

            return;
        }
        // Get data item for each
        var items = [];
        $.each(sel, function (idx, row) {
            var item = grid.dataItem(row);
            items.push(item);
        });
        var items1 = [];
        $.each(SelectedLineItem.ComplianceCodes, function (index, item) {
            var ABRCCs = items.filter(function (obj) {
                return obj.Code == item.Code;
            });
            if (ABRCCs.length == 0)
                items1.push(item)
        });
        Array.prototype.push.apply(items, items1);
        if ($scope.PhaseCode == 'RES') {
            $.each($scope.ResPhaseFRCodes, function (index, item) {
                items.push(item);
            });
            $scope.ResPhaseFRCodes = [];
        }
        var selectedCompCodes = items;
        $scope.selectedCompCodesscope = selectedCompCodes;
        $scope.TrackCodes = null;
        FillCompCodeInfo(selectedCompCodes);
        FillLineItemObjectForUpdate("CompCode", null, null);
        setTimeout(function () {
            $scope.SavePanelLineDetails("ComplianceCodes", null, null);

            if ($scope.ShowNotificationPopup && $scope.CommentEditInd === 'Y')
                $scope.showNotificationLetter();
        });
        setTimeout(function () {
            $scope.modalInstance.close();
            var mygrid = $("#PanelLineItemGrid").data("kendoGrid");
            var rowInd = $(mygrid.current().closest('tr')[0])[0].rowIndex;
            var selectedGridCell = mygrid.current().index();
            mygrid.editCell(mygrid.tbody.find("tr").eq(rowInd).find("td").eq(selectedGridCell));
        }, 200);
        //var checked = [];
        //for (var i in checkedIds) {
        //    if (checkedIds[i]) {
        //        checked.push(i);
        //    }
        //}

        //alert(checked);

    }

    $scope.Print = function () {
        var PrintableData = localStorageService.get("TrackDetailPrint");
        if (PrintableData !== null) {
            PrintTrackCode(PrintableData)
        }

    }
    function PrintTrackCode(data) {

        var printWindow = window.open('', '', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=500,width=700');
        printWindow.document.write('<html><head><title></title>');
        printWindow.document.write('</head><body >');
        TrackCodeDetail(data, printWindow);
        //printWindow.document.write(TrackCodeDetail(data, printWindow));
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }

    function TrackCodeDetail(data, printWindow) {
        var body = printWindow.document.body,
            tbl = printWindow.document.createElement('table');
        tbl.style.width = '100%';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode('Track Codes'));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '2');
        td.appendChild(printWindow.document.createTextNode('Code'));
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.setAttribute('colspan', '12');
        td.appendChild(printWindow.document.createTextNode('Description'));
        td.style.textAlign = 'left';

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("HR"));
        td.setAttribute('colspan', '16');

        for (var i = 0; i < data.length; i++) {
            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:16px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')


            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(data[i].TrackCd));
            td.setAttribute('colspan', '12');

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(data[i].TrackCdDesc));
            td.setAttribute('colspan', '12');

            tr = tbl.insertRow();
            td = tr.insertCell();
            td.appendChild(printWindow.document.createElement("HR"));
            td.setAttribute('colspan', '16');
            body.appendChild(tbl);


        }

        return tbl.outerHTML;
    }
    $scope.Savetrackcode = function () {
        var grid = $("#trackcodegrid").data("kendoGrid");
        var sel = $("input:checked", grid.tbody).closest("tr");
        var items = [];
        $.each(sel, function (idx, row) {
            var item = grid.dataItem(row);
            items.push(item);
        });

        var selectedTrackCodes = items;
        FillTrackCodeInfo(selectedTrackCodes);
        FillLineItemObjectForUpdate("TrackCode", null, null);
        localStorageService.add("NewTrackCodeInfo", null);
        setTimeout(function () {
            $scope.SavePanelLineDetails("TrackCodes", null, null);
        });
        setTimeout(function () {
            $scope.modalInstance.close();
        }, 200);
    }

    function OnUpdateCompcode(e) {
        var previous = this._savedOld;
        var current = this.value();
        var diff = [];
        // if (previous) {
        //     diff = $(previous).not(current).get();
        // }
        this._savedOld = current.slice(0);
        //if (diff.length > 0) {
        $scope.selectedcompcodes = current;
        $scope.updatecompCode();
        //}
    }

    $scope.updatecompCode = function () {
        var selectedComp = $scope.selectedcompcode;
        var selectedCompcodesscope = $scope.selectedcompcodes;
        SelectedCCValue = [];
        var prev = null;
        $.each(selectedCompcodesscope, function (index, item) {
            $.grep(SelectedLineItem.ComplianceCodes, function (obj) {
                if (obj.ComplianceCd === item) {
                    obj.Phase = $scope.PhaseCode;
                    if (selectedComp !== item) {
                        if (prev != obj.ComplianceCd) {
                            SelectedCCValue.push(obj);
                            prev = obj.ComplianceCd;
                        }
                    }
                }
            });
        });

        setTimeout(function () {
            FillCompCodeInfo(SelectedCCValue);
            FillLineItemObjectForUpdate("CompCode", null, null);
            $scope.SavePanelLineDetails("ComplianceCodes", null, null);
        });
    };

    function onCompSelect(e) {
        var CompCode = e.item[0].children['0'].children['0'].innerHTML;
        var ReductionType = CompCode.split('-')[0];
        if ($scope.PhaseCode === "RES" && ReductionType.trim() === "FR") {
            e.preventDefault();
        }
    }
    function onDataBound(e) {
        $(e.sender.tagList).find("li span.k-delete").remove();
    }


    function Onopen(e) {

        $(e.sender.tagList).find("li span.k-delete").remove();

    }
    function onCompCodeMultiSelectClose(e) {
        var selectedCompCodes = e.sender.options.value;
        $scope.selectedCompCodesscope = selectedCompCodes;
        $scope.TrackCodes = null;
        FillCompCodeInfo(selectedCompCodes);
        FillLineItemObjectForUpdate("CompCode", null, null);
        setTimeout(function () {
            $scope.SavePanelLineDetails("ComplianceCodes", null, null);
            if ($scope.ShowNotificationPopup && $scope.CommentEditInd === 'Y')
                $scope.showNotificationLetter();
        });
    }

    function GetTrackCode(container, options) {
        if ((typeof options) !== "undefined")
            var SelectedValue = options.model.lstTrackCodes;
        var invoiceid = options.model.InvoiceId;
        var trackCodeArray = SelectedValue.toJSON();
        var trackCodes = "";
        $.each(trackCodeArray, function (index, item) {
            trackCodes = trackCodes + ("<div class='divTCclass' id='" + trackCodeArray[index].Id + "-" + options.model.LiSeq + "'><div id='divTrackCode' title='" + trackCodeArray[index].Description + "' >" + trackCodeArray[index].TrackCd + "</div></div>");
        });

        var pasteString = '';
        if ($scope.copyTrackCodeValue != null) {
            pasteString = "<button class='menubar-small-btn input-group-addon' id='pasteIconTrack'  style='width:15%;padding:3.5px 1px !important' ng-click='pasteTrackCode($event)'>" +
                "<i class='glyphicon glyphicon-paste' style='font-size: 11px; padding-left: 2px;'></i></button>";
        }

        $("<div  class='input-group' style='display: flex;'>" +
            "<input id='Trackcode' autocomplete='off' type='text' class='form-control' name='Trackcode' value='' style='width:60%' invoiceid='" + invoiceid +
            "'  ng-enter='addTrackcode(" + invoiceid + ")' placeholder='Track Code'>" +
            "<button class='menubar-small-btn input-group-addon' invoiceid='" + invoiceid + "' style='width:15%;padding:5px 0px !important;font-size: 13px;'  ng-click='showLineItemTrackCode()'>" +
            "<i class='mdi mdi-plus' ></i></span></button>" +
            pasteString +
            "</div>" + trackCodes)
            .appendTo(container);
        //setTimeout(function () {
        //    $('#Trackcode').val('');
        //});
    }

    $scope.showLineItemTrackCode = function () {
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        $scope.TrackCdScroll = grid.content[0].scrollTop;
        var params = {
            "MatterId": SelectedLineItem.MatterId, "InvoiceId": SelectedLineItem.InvoiceId, "trkcode": SelectedLineItem.TrackCodes
        };

        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/LineItemTrackCode.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogTrackNote"), $scope.dialogTrackNote, $scope.Labels.TrackCodesPopupTitle, _url, $(window).width() - 255 + "px", $(window).height() - 48 + "px", null, $scope.onTrackCodePopupClose);
    }

    $scope.onTrackCodePopupClose = function () {
        if (localStorageService.get("ApplyOrClose") == "Apply") {
            $scope.TrackCodes = localStorageService.get("CodeData");
            FillLineItemObjectForUpdate("TrackCode", null, null);
            localStorageService.add("NewTrackCodeInfo", null);
            setTimeout(function () {
                $scope.SavePanelLineDetails("TrackCodes", null, null);
            });
            localStorageService.remove("CodeData");
            localStorageService.remove("ApplyOrClose");
        }
        if (localStorageService.get("NewOrClose") == "New") {
            localStorageService.remove("NewOrClose");
            showAddNewTrackCode('', '', '');
        }
        $scope.GetOneLineItemAPI();
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        grid.content[0].scrollTop = $scope.TrackCdScroll;
    }

    function onSelectTrackcode(e) {
        if (IsEditTrackCodeClicked == "Y")
            e.preventDefault();
        IsEditTrackCodeClicked = "N";

    }
    function onDeselectTrackcode(e) {
        if (IsEditTrackCodeClicked == "Y")
            e.preventDefault();
        IsEditTrackCodeClicked = "N";

    }

    function onTrackCodeMultiSelectClose(e) {
        var selectedTrackCodes = e.sender.options.value;
        $scope.ComplianceCodes = null
        FillTrackCodeInfo(selectedTrackCodes);
        FillLineItemObjectForUpdate("TrackCode", null, null);

        setTimeout(function () {
            $scope.SavePanelLineDetails("TrackCodes", null, null);
        });
    }
    function FillLineItemObjectForUpdate(Parent, AuditedRate, AuditedUnits) {

        $scope.LineItemInfoObj.Action = "U";
        $scope.LineItemInfoObj.Rate = SelectedLineItem.Rate;
        $scope.LineItemInfoObj.Units = SelectedLineItem.Units;
        $scope.LineItemInfoObj.Narrative = SelectedLineItem.Narrative;

        if ($scope.PhaseCode === "RES") {
            $scope.LineItemInfoObj.AuditedRate = Parent === "LineItem" ? AuditedRate : (SelectedLineItem.FinalRate === "N/A" ? "0.0000" : SelectedLineItem.FinalRate);
            $scope.LineItemInfoObj.AuditedUnits = Parent === "LineItem" ? AuditedUnits : (SelectedLineItem.FinalUnits === "N/A" ? "0" : SelectedLineItem.FinalUnits);
        } else {
            if (((SelectedLineItem.AuditedRate === "N/A" ? "0.0000" : SelectedLineItem.AuditedRate) * (SelectedLineItem.AuditedUnits === "N/A" ? "0" : SelectedLineItem.AuditedUnits)) > (SelectedLineItem.Rate * SelectedLineItem.Units)) {
                $scope.LineItemInfoObj.AuditedRate = SelectedLineItem.Rate;
                $scope.LineItemInfoObj.AuditedUnits = SelectedLineItem.Units;
            }
            else {

                $scope.LineItemInfoObj.AuditedRate = Parent === "LineItem" ? AuditedRate : (SelectedLineItem.AuditedRate === "N/A" ? "0.0000" : SelectedLineItem.AuditedRate);
                $scope.LineItemInfoObj.AuditedUnits = Parent === "LineItem" ? AuditedUnits : (SelectedLineItem.AuditedUnits === "N/A" ? "0" : SelectedLineItem.AuditedUnits);
            }
        }

        $scope.LineItemInfoObj.Id = SelectedLineItem.Id;
        $scope.LineItemInfoObj.InvoiceId = SelectedLineItem.InvoiceId
        $scope.LineItemInfoObj.LiSeq = SelectedLineItem.LiSeq;
        $scope.LineItemInfoObj.BlockSeq = SelectedLineItem.BlockSeq;
        $scope.LineItemInfoObj.ComplianceCodes = $scope.ComplianceCodes;
        $scope.LineItemInfoObj.TrackCodes = $scope.TrackCodes;
    }
    function FillCompCodeInfo(selectedCompCodes) {

        var oldlstCodes = [];
        var lstCodesSelected = [];
        var CodeData = [];
        var prevold = null;
        $scope.PrimaryIndExists = false;
        $scope.ShowNotificationPopup = false;
        $.each(SelectedLineItem.ComplianceCodes, function (index, item) {
            item.Phase = $scope.PhaseCode;

            if ($scope.CompcodeAction === "D") {
                if (item.PrimaryInd == "Y" && item.Code !== $scope.selectDeletedCompcode.toString()) {
                    $scope.PrimaryIndExists = true;
                }
            } else {
                if (item.PrimaryInd == "Y") {
                    $scope.PrimaryIndExists = true;
                }
            }

            if (prevold != item.ComplianceAndReTypeCd) {
                oldlstCodes.push(item.ComplianceAndReTypeCd);
                prevold = item.ComplianceAndReTypeCd;
            }
        });
        var prevlst = null;
        $.each(selectedCompCodes, function (index, item) {
            item.Phase = $scope.PhaseCode;
            if (prevlst != item.ComplianceAndReTypeCd) {
                lstCodesSelected.push(item.ComplianceAndReTypeCd);
                prevlst = item.ComplianceAndReTypeCd;
            }
        });
        var deletedCodes = $(oldlstCodes).not(lstCodesSelected).get();
        var insertedCodes = $(lstCodesSelected).not(oldlstCodes).get();
        var updatedCodes = $(lstCodesSelected).not($(lstCodesSelected).not(oldlstCodes).get()).get();
        if ($scope.PrimaryIndExists && $scope.sopsPrimaryInd == "Y" && $scope.makePrimaryRan == false)
            GetUpdateCodesRemovePrimaryIdentifier(updatedCodes, selectedCompCodes, CodeData);
        GetInsertedCodeswithPrimaryIdentifier(insertedCodes, selectedCompCodes, CodeData);
        GetDeletedCodeswithPrimaryIdentifier(deletedCodes, selectedCompCodes, CodeData);


        if ($scope.CompcodeAction !== "D") {
            $.each(updatedCodes, function (index, item) {
                $.grep(selectedCompCodes, function (obj) {
                    if (obj.ComplianceAndReTypeCd === item) {
                        CodeData.push({
                            action: "U", PrimaryInd: obj.PrimaryInd, reductiontype: obj.ReductionType, detailnotes: "", maxrate: obj.MaxRate, maxunits: obj.MaxUnits, UseMaxRateInd: obj.UseMaxRateInd, UseMaxUnitsInd: obj.UseMaxUnitsInd, phase: obj.Phase, code: obj.Code, compliancecodes_Id: "0"
                        });
                    }
                });
            });
        }

        if (CodeData.length > 0) {
            $scope.DisableFinalUnit = false;
            $scope.DisableFinalRate = false;
        }
        else {
            $scope.DisableFinalUnit = true;
            $scope.DisableFinalRate = true;
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        $scope.ComplianceCodes = CodeData;
    }

    function GetUpdateCodesRemovePrimaryIdentifier(updatedCodes, selectedCompCodes, CodeData) {
        var CompCodeArray = [];
        var SortArray = [];
        $.each(updatedCodes, function (index, item) {
            $.grep(selectedCompCodes, function (obj) {
                if (obj.ComplianceAndReTypeCd === item) {
                    CompCodeArray.push(obj);
                }
            });
        });
        $.each(CompCodeArray, function (index, item) {
            item.PrimaryInd = "N";
            CalculateAmountforLineItem(item, SortArray);
        });
        SortArray.sort(compare);
        $.each(SortArray, function (index, item) {
            if ($scope.PrimaryIndExists) {
                item.PrimaryInd = "N";
                $scope.PrimaryIndExists = false;
            }
            $.grep(selectedCompCodes, function (obj) {
                if (obj.ComplianceCd === item.Code) {
                    CodeData.push({
                        action: "U", PrimaryInd: item.PrimaryInd, reductiontype: obj.ReductionType, detailnotes: "", maxrate: obj.MaxRate, maxunits: obj.MaxUnits, UseMaxRateInd: obj.UseMaxRateInd, UseMaxUnitsInd: obj.UseMaxUnitsInd, phase: $scope.PhaseCode, code: obj.Code, compliancecodes_Id: "0"
                    });
                }
            });
        });
    }

    function GetInsertedCodeswithPrimaryIdentifier(insertedCodes, selectedCompCodes, CodeData) {
        var CompCodeArray = [];
        var SortArray = [];
        $.each(insertedCodes, function (index, item) {
            $.grep(selectedCompCodes, function (obj) {
                if (obj.ComplianceAndReTypeCd === item) {
                    CompCodeArray.push(obj);
                }
            });
        });
        $.each(CompCodeArray, function (index, item) {
            item.PrimaryInd = "N";
            CalculateAmountforLineItem(item, SortArray);
        });

        SortArray.sort(compare);
        $.each(SortArray, function (index, item) {
            if (index === 0) {
                if (!$scope.PrimaryIndExists) {
                    item.PrimaryInd = "Y";
                    if (SelectedLineItem.HasComments !== "Y" && item.PrimaryInd === "Y" && item.ReductionType === "FR")
                        $scope.ShowNotificationPopup = true;
                    if ($scope.sopsPrimaryInd == "N") {
                        item.NewRate = (item.UseMaxRateInd == 'N') ? parseFloat(SelectedLineItem.Rate) : parseFloat(item.MaxRate);
                        item.NewUnit = (item.UseMaxUnitsInd == 'N') ? parseFloat(SelectedLineItem.Units) : parseFloat(item.MaxUnits);
                    }
                    if ($scope.PhaseCode === "RES") {
                        if (item.NewRate < SelectedLineItem.Rate) {
                            SelectedLineItem.FinalRate = item.NewRate;
                        }
                        else {
                            if ($scope.sopsPrimaryInd == "Y") SelectedLineItem.FinalRate = SelectedLineItem.Rate;
                        }
                        if (item.NewUnit < SelectedLineItem.Units) {
                            SelectedLineItem.FinalUnits = item.NewUnit;
                        }
                        else {
                            if ($scope.sopsPrimaryInd == "Y") SelectedLineItem.FinalUnits = SelectedLineItem.Units;
                        }
                    }
                    else {
                        if (item.NewRate < SelectedLineItem.Rate) {
                            SelectedLineItem.AuditedRate = item.NewRate;
                        }
                        else {
                            if ($scope.sopsPrimaryInd == "Y") SelectedLineItem.AuditedRate = SelectedLineItem.Rate;
                        }
                        if (item.NewUnit < SelectedLineItem.Units) {
                            SelectedLineItem.AuditedUnits = item.NewUnit;
                        }
                        else {
                            if ($scope.sopsPrimaryInd == "Y") SelectedLineItem.AuditedUnits = SelectedLineItem.Units;
                        }
                    }
                }
            }
            else
                item.PrimaryInd = "N";

            $.grep(selectedCompCodes, function (obj) {
                if (obj.ComplianceCd === item.Code) {
                    CodeData.push({
                        action: "I", PrimaryInd: item.PrimaryInd, reductiontype: obj.ReductionType, detailnotes: "", maxrate: obj.MaxRate, maxunits: obj.MaxUnits, UseMaxRateInd: obj.UseMaxRateInd, UseMaxUnitsInd: obj.UseMaxUnitsInd, phase: $scope.PhaseCode, code: obj.Code, compliancecodes_Id: "0"
                    });
                }
            });
        });
    }

    function GetDeletedCodeswithPrimaryIdentifier(deletedCodes, selectedCompCodes, CodeData) {
        var CompCodeArray = [];
        var SortArray = [];
        $.each(deletedCodes, function (index, item) {
            $.grep(selectedCompCodes, function (obj) {
                if (obj.ComplianceAndReTypeCd !== item) {
                    CompCodeArray.push(obj);
                }
            });
        });
        $.each(CompCodeArray, function (index, item) {
            if ($scope.CompcodeAction !== "D") {
                item.PrimaryInd = "N";
            }
            CalculateAmountforLineItem(item, SortArray);
        });
        SortArray.sort(compare);
        if (deletedCodes.length > 0) {
            if (SortArray.length > 0) {
                $.each(SortArray, function (index, item) {
                    if (index === 0) {
                        if (!$scope.PrimaryIndExists) {
                            item.PrimaryInd = "Y";
                            if (SelectedLineItem.HasComments !== "Y" && item.PrimaryInd === "Y" && item.ReductionType === "FR")
                                $scope.ShowNotificationPopup = true;

                            item.NewRate = (item.UseMaxRateInd == 'N') ? parseFloat(SelectedLineItem.Rate) : parseFloat(item.MaxRate);
                            item.NewUnit = (item.UseMaxUnitsInd == 'N') ? parseFloat(SelectedLineItem.Units) : parseFloat(item.MaxUnits);

                            if ($scope.PhaseCode === "RES") {
                                if (item.NewRate < SelectedLineItem.Rate) {
                                    SelectedLineItem.FinalRate = item.NewRate;
                                }
                                else {
                                    SelectedLineItem.FinalRate = SelectedLineItem.Rate;
                                }
                                SelectedLineItem.FinalUnits = item.NewUnit;
                                SelectedLineItem.FinalAmount = SelectedLineItem.FinalRate * SelectedLineItem.FinalUnits;

                            }
                            else {
                                if (item.NewRate < SelectedLineItem.Rate) {
                                    SelectedLineItem.AuditedRate = item.NewRate;
                                }
                                else {
                                    SelectedLineItem.AuditedRate = SelectedLineItem.Rate;
                                }
                                if (item.NewUnit < SelectedLineItem.Units) {
                                    SelectedLineItem.AuditedUnits = item.NewUnit;
                                }
                                else {
                                    SelectedLineItem.AuditedUnits = SelectedLineItem.Units;
                                }
                                //SelectedLineItem.AuditedRate = item.NewRate;
                                //SelectedLineItem.AuditedUnits = item.NewUnit;
                                SelectedLineItem.AuditedAmount = SelectedLineItem.AuditedRate * SelectedLineItem.AuditedUnits;
                            }
                        }
                    }
                    else {
                        if ($scope.CompcodeAction !== "D") {
                            item.PrimaryInd = "N";
                        }
                    }

                    $.grep(selectedCompCodes, function (obj) {
                        if (obj.ComplianceCd === item.Code) {
                            CodeData.push({
                                action: "U", PrimaryInd: item.PrimaryInd, reductiontype: obj.ReductionType, detailnotes: "", maxrate: obj.MaxRate, maxunits: obj.MaxUnits, UseMaxRateInd: obj.UseMaxRateInd, UseMaxUnitsInd: obj.UseMaxUnitsInd, phase: $scope.PhaseCode, code: obj.Code, compliancecodes_Id: "0"
                            });
                        }
                    });
                });
            }
            else {
                if ($scope.PhaseCode === "RES") {
                    SelectedLineItem.FinalRate = SelectedLineItem.Rate;
                    SelectedLineItem.FinalUnits = SelectedLineItem.Units;
                    SelectedLineItem.FinalAmount = SelectedLineItem.FinalRate * SelectedLineItem.FinalUnits;

                }
                else {
                    SelectedLineItem.AuditedRate = SelectedLineItem.Rate;
                    SelectedLineItem.AuditedUnits = SelectedLineItem.Units;
                    SelectedLineItem.AuditedAmount = SelectedLineItem.AuditedRate * SelectedLineItem.AuditedUnits;
                }

            }
        }
        $.each(deletedCodes, function (index, item) {
            $.grep(SelectedLineItem.ComplianceCodes, function (obj) {
                if (obj.ComplianceAndReTypeCd === item) {
                    CodeData.push({
                        action: "D", PrimaryInd: obj.PrimaryInd, reductiontype: obj.ReductionType, detailnotes: "", maxrate: obj.MaxRate, maxunits: obj.MaxUnits, UseMaxRateInd: obj.UseMaxRateInd, UseMaxUnitsInd: obj.UseMaxUnitsInd, phase: obj.Phase, code: obj.Code, compliancecodes_Id: "0"
                    });
                }
            });
        });
    }

    function compare(a, b) {
        if (a.Amount < b.Amount)
            return -1;
        if (a.Amount > b.Amount)
            return 1;
        return 0;
    }

    function CalculateAmountforLineItem(item, SortArray) {
        var NewAmount = 0.00;
        var NewRate = 0.00;
        var NewUnit = 0.00;
        if ($scope.sopsPrimaryInd == "Y") {
            NewRate = (item.UseMaxRateInd == 'N') ? parseFloat(SelectedLineItem.Rate) : parseFloat(item.MaxRate);
            NewUnit = (item.UseMaxUnitsInd == 'N') ? parseFloat(SelectedLineItem.Units) : parseFloat(item.MaxUnits);
            NewAmount = (parseFloat(NewRate) * parseFloat(NewUnit));
        }
        else {
            NewRate = parseFloat(SelectedLineItem.Rate);
            NewUnit = parseFloat(SelectedLineItem.Units);
            NewAmount = (parseFloat(NewRate) * parseFloat(NewUnit));
        }
        if (item.ReductionType != "GNC") {
            NewAmount += .001;
        }
        SortArray.push({
            Code: item.ComplianceCd, PrimaryInd: item.PrimaryInd, NewRate: NewRate, NewUnit: NewUnit, NewAmount: NewAmount, ReductionType: item.ReductionType, UseMaxRateInd: item.UseMaxRateInd, UseMaxUnitsInd: item.UseMaxUnitsInd, MaxRate: item.MaxRate, MaxUnits: item.MaxUnits
        });
    }

    function FillTrackCodeInfo(selectedTrackCodes) {
        var oldlstCodes = [];
        var lstCodesSelected = [];
        var CodeData = [];
        $.each(SelectedLineItem.TrackCodes, function (index, item) {
            oldlstCodes.push(item.TrackCd);
        });
        $.each(selectedTrackCodes, function (index, item) {
            lstCodesSelected.push(item.TrackCd);
        });
        var deletedCodes = $(oldlstCodes).not(lstCodesSelected).get();
        var insertedCodes = $(lstCodesSelected).not(oldlstCodes).get();

        $.each(insertedCodes, function (index, item) {
            $.grep(selectedTrackCodes, function (obj) {
                if (obj.TrackCd === item) {
                    CodeData.push({
                        action: "I", code: obj.TrackCd, trackcodes_Id: "0"
                    });
                }
            });
        });

        $.each(deletedCodes, function (index, item) {
            $.grep(SelectedLineItem.TrackCodes, function (obj) {
                if (obj.TrackCd === item) {
                    CodeData.push({
                        action: "D", code: obj.TrackCd, trackcodes_Id: "0"
                    });
                }
            });
        });

        $scope.TrackCodes = CodeData;
    }
    $('#PanelLineItemGrid').on('click', 'table tr', function () {
        $(".divCCclass").removeAttr('style', 'background-color:orange;');
        $(".divTCclass").removeAttr('style', 'background-color:orange;');
        //$(".compcodeclass").hide();
    });
    $scope.NewTrackCodeClose = function () {
        $scope.trackcodeDatasource = null;
        $scope.showLineItemTrackCode();
        //var trackId = localStorageService.get("EditedTrackId");
        //localStorageService.add("EditedTrackId", '');

        //$scope.GetTrackCodes();
        //var multiSelect = $("#lstTrackCodes").data("kendoMultiSelect");
        //if (typeof multiSelect != 'undefined' && multiSelect != null) {
        //    multiSelect.setDataSource($scope.tackCodeDataSource);
        //    if (trackId != null && trackId != '' && trackId != '0') {

        //        trackId = parseInt(trackId);
        //        var newTrackItem = $.grep($scope.tackCodeDataSource, function (itemval) {
        //            return itemval.TrackId == trackId;
        //        });
        //        if (newTrackItem.length > 0) {
        //            var trackCodeVal = multiSelect.value();
        //            trackCodeVal.push(newTrackItem[0].TrackCd);
        //            multiSelect.value(trackCodeVal);
        //            multiSelect.trigger("close");
        //        }
        //    }
        //}

        ////if ($("#dialogNewTrackCode") !== undefined && $("#dialogNewTrackCode").data("kendoWindow")) {
        ////    var dialogInvoiceSort = $("#dialogNewTrackCode").data("kendoWindow");
        ////    dialogInvoiceSort.destroy();
        ////    $("<div id='dialogNewTrackCode'></div>").insertAfter("#dialogTrackCode");
        ////}
        //$scope.InvId = localStorageService.get("AddTrackInvoiceId");
        //$scope.addTrackcode($scope.InvId);
    }

    $scope.makeprimary = function (Code) {
        //var row;
        //var cell = $(e.currentTarget.offsetParent)[0];
        //localStorageService.add("cellIndex", cell.cellIndex);
        //try {
        //    localStorageService.add("rowIndex", cell.closest('tr').rowIndex);
        //    row = cell.closest('tr');
        //}
        //catch (err) {
        //    localStorageService.add("rowIndex", $(e.currentTarget.offsetParent).closest('tr')[0].rowIndex);
        //    row = $(e.currentTarget.offsetParent).closest('tr')[0];
        //}
        //var grid = $("#PanelLineItemGrid").data("kendoGrid");
        //SelectedLineItem = grid.dataItem(row);
        //SelectedLineItemNotice = grid.dataItem(row);
        var selectedComp = Code;
        var selectedCompcodesscope = Code;
        SelectedCCValue = [];
        var prev = null;

        $.each(SelectedLineItem.ComplianceCodes, function (index, obj) {
            if (selectedComp == obj.ComplianceCd) {
                obj.PrimaryInd = "Y";
                if ($scope.PhaseCode === "RES") {
                    SelectedLineItem.FinalRate = (obj.UseMaxRateInd == 'N') ? SelectedLineItem.Rate : obj.MaxRate;
                    SelectedLineItem.FinalUnits = (obj.UseMaxUnitsInd == 'N') ? SelectedLineItem.Units : obj.MaxUnits;
                }
                else {
                    SelectedLineItem.AuditedRate = (obj.UseMaxRateInd == 'N') ? SelectedLineItem.Rate : obj.MaxRate;
                    SelectedLineItem.AuditedUnits = (obj.UseMaxUnitsInd == 'N') ? SelectedLineItem.Units : obj.MaxUnits;
                }
                $("#btnMakePrimary").prop("disabled", true);
            } else {
                obj.PrimaryInd = "N";
            }
            if (prev != obj.ComplianceCd) {
                SelectedCCValue.push(obj);
                prev = obj.ComplianceCd;
            }
            //  }
        });
        $scope.makePrimaryRan = true;
        FillCompCodeInfo(SelectedCCValue);
        FillLineItemObjectForUpdate("CompCode", null, null);
        setTimeout(function () {
            $scope.SavePanelLineDetails("ComplianceCodes", null, null);
        });

        var PrimaryFRCodePresent1 = 0;
        $.each(SelectedLineItem.ComplianceCodes, function (index, item) {
            if (item.ReductionType == "FR" && item.PrimaryInd == "Y") {
                PrimaryFRCodePresent1++;
            }
        });
        if (PrimaryFRCodePresent1 > 0) {
            if (SelectedLineItem.HasComments == "N" && $scope.CommentEditInd === 'Y') {
                $scope.showNotificationLetter();
            }
        }
    }

    $scope.copycompcode = function (code) {
        $scope.copyCompCodeValue = code;
        //code to copy data to clipboard.
        ngClipboard.toClipboard($scope.copyCompCodeValue);
    };

    $scope.pasteCompcode = function (event) {
        if ($scope.copyCompCodeValue != null) {
            $('#compcode').val($scope.copyCompCodeValue);
        }
    };

    $scope.deletecompCode = function (code, e) {
        e.stopPropagation();
        e.stopImmediatePropagation();
        var gridElement = $("#PanelLineItemGrid");
        kendo.ui.progress(gridElement, true);
        var row;
        var cell = $(e.currentTarget.offsetParent)[0];
        localStorageService.add("cellIndex", cell.cellIndex);
        try {
            localStorageService.add("rowIndex", cell.closest('tr').rowIndex);
            row = cell.closest('tr');
        }
        catch (err) {
            localStorageService.add("rowIndex", $(e.currentTarget.offsetParent).closest('tr')[0].rowIndex);
            row = $(e.currentTarget.offsetParent).closest('tr')[0];
        }
        //var a = $scope.selectedcompcode;
        // var selectedComp = $scope.selectedcompcode;
        //var delPerson = $scope.persons[idx];
        var selectedComp = code;


        var selectedCompcodesscope = $scope.selectedcompcodes;
        //  var listCCodes = $("#lstCompCodes").data("kendoMultiSelect").value();

        //var row = $(e.currentTarget.offsetParent)[0].closest('tr');
        var grid = $("#PanelLineItemGrid").data("kendoGrid");
        SelectedLineItem = grid.dataItem(row);
        SelectedLineItemNotice = grid.dataItem(row);

        DeleteCompCode(code);
    };

    function DeleteCompCode(code) {
        $scope.selectDeletedCompcode = code;
        $scope.CompcodeAction = "D";
        var SelectedCCValue = SelectedLineItem.ComplianceCodes;

        SelectedCCValue = SelectedCCValue.filter(function (obj) {
            return obj.Code != code;
        });

        FillCompCodeInfo(SelectedCCValue);
        FillLineItemObjectForUpdate("CompCode", null, null);
        $scope.SavePanelLineDetails("ComplianceCodes", null, null);

        $scope.selectDeletedCompcode = "";
        $scope.CompcodeAction = "NA";

        var PrimaryFRCodePresent = 0;
        $.each(SelectedLineItem.ComplianceCodes, function (index, item) {
            if (item.ReductionType == "FR" && item.PrimaryInd == "Y") {
                PrimaryFRCodePresent++;
            }
        });
        if (PrimaryFRCodePresent > 0) {
            if (SelectedLineItem.HasComments == "N" && $scope.CommentEditInd === 'Y') {
                $scope.showNotificationLetter();
            }
        }
    }

    $scope.delatetrackCode = function (Id) {
        var gridElement = $("#PanelLineItemGrid");
        //var row;
        kendo.ui.progress(gridElement, true);
        //localStorageService.add("cellIndex", $(e.currentTarget.offsetParent)[0].cellIndex);
        //try {
        //    localStorageService.add("rowIndex", $(e.currentTarget.offsetParent)[0].closest('tr').rowIndex);
        //    row = $(e.currentTarget.offsetParent)[0].closest('tr');
        //}
        //catch (err) {
        //    localStorageService.add("rowIndex", $(e.currentTarget.offsetParent).closest('tr')[0].rowIndex);
        //    row = $(e.currentTarget.offsetParent).closest('tr');
        //}

        SelectedCCValue = [];

        //var grid = $("#PanelLineItemGrid").data("kendoGrid");
        //SelectedLineItem = grid.dataItem(row);
        //SelectedLineItemNotice = grid.dataItem(row);


        SelectedCCValue = SelectedLineItem.TrackCodes;
        var SelectedCCValue = SelectedCCValue.filter(function (obj) {
            return obj.Id != Id;
        });

        FillTrackCodeInfo(SelectedCCValue);
        FillLineItemObjectForUpdate("TrackCode", null, null);

        setTimeout(function () {
            $scope.SavePanelLineDetails("TrackCodes", null, null);
        });

    };

    $scope.copytrackCode = function (Id) {
        var gridElement = $("#PanelLineItemGrid");
        kendo.ui.progress(gridElement, true);
        //var row;
        //localStorageService.add("cellIndex", $(e.currentTarget.offsetParent)[0].cellIndex);
        //try {
        //    localStorageService.add("rowIndex", $(e.currentTarget.offsetParent)[0].closest('tr').rowIndex);
        //    row = $(e.currentTarget.offsetParent)[0].closest('tr');
        //}
        //catch (err) {
        //    localStorageService.add("rowIndex", $(e.currentTarget.offsetParent).closest('tr')[0].rowIndex);
        //    row = $(e.currentTarget.offsetParent).closest('tr');
        //}
        //var grid = $("#PanelLineItemGrid").data("kendoGrid");
        //SelectedLineItem = grid.dataItem(row);
        //SelectedLineItemNotice = grid.dataItem(row);
        var SelectedCCValue = [];
        SelectedCCValue = SelectedLineItem.TrackCodes;
        SelectedCCValue = SelectedCCValue.filter(function (obj) {
            return obj.Id == Id;
        });
        $scope.copyTrackCodeValue = SelectedCCValue[0].TrackCd;
        //code to copy data to clipboard.
        ngClipboard.toClipboard($scope.copyTrackCodeValue);
        kendo.ui.progress(gridElement, false);
    };

    $scope.pasteTrackCode = function (event) {
        if ($scope.copyTrackCodeValue != null) {
            $('#Trackcode').val($scope.copyTrackCodeValue);
        }
    };

    $scope.fromDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (fromDate) {
            fromDate = new Date(fromDate);
            fromDate.setDate(fromDate.getDate());
            to.min(fromDate);
        } else if (toDate) {
            from.max(new Date(toDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.toDateChange = function (id) {
        var from = $('#' + id + 'From').data('kendoDatePicker');
        var to = $('#' + id + 'To').data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (toDate) {
            toDate = new Date(toDate);
            toDate.setDate(toDate.getDate());
            from.max(toDate);
        } else if (fromDate) {
            to.min(new Date(fromDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };

    $scope.changePager = function (e) {
        $scope.PagevalModified = true;
        $scope.currentPageVal = parseInt(this.value());
        //TODO Paging with grouping

        $scope.PanelLineItemGridOptions.dataSource.read();
    }
    function setPagerDataSource(maxPageNumber) {
        $scope.lblPageRange = $scope.fRecord + " - " + $scope.lRecord + " of " + $scope.TotalLiCount + " Items";
        $scope.pageValSource = [];
        for (var k = 1; k <= maxPageNumber; k++) {
            var obj = new Object();
            obj.Val = k.toString();
            obj.ID = k;
            $scope.pageValSource.push(obj);
        }
        $("#PageVal").kendoDropDownList({
            dataTextField: "Val",
            dataValueField: "ID",
            dataSource: $scope.pageValSource,
            index: 0,
            change: $scope.changePager
        });
    }

    $(document).ready(function () {
        //$("#panelbar>.k-item>.k-header").mouseenter(function (e) {
        //    $(this).addClass("k-state-hover");
        //})
        //$("#panelbar>.k-item>.k-header").mouseleave(function (e) {
        //    $(this).removeClass("k-state-hover");
        //})
        //$("#panelbar>.k-item>.k-header").click(function (e) {
        //    $("#panelbar").toggleClass("collapsed");
        //})

        setTimeout(function () {
            $(document).on('click', function () {
                $('[data-toggle="tooltip"]').tooltip('hide');
            });
            $('#navbar').on('click', function () {
                $('[data-toggle="tooltip"]').tooltip('hide');
            });
        });

        kendo.ui.progress($(document.body), false);
        $scope.MainGridReadByGroup();
    });

    $scope.GenerateJson = function () {
        $.ajax({
            url: getLineItemListFilterSearchAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phaseCd: $scope.PhaseCode
            },
            cache: false,
            success: function (result) {

            }
        });
    };

    $scope.GetSelectedCCVals = function (selectedLineItemsComplianceCodes, complianceCodes) {
        var SelectedCCValue = [];

        $.each(selectedLineItemsComplianceCodes, function (index, item) {
            $.grep(complianceCodes, function (obj) {
                if (obj.ComplianceCd === item) {
                    if (obj.Phase == $scope.PhaseCode || obj.Phase == null)
                        obj.Phase = $scope.PhaseCode;
                    if ($scope.PrimaryInd === item) {
                        obj.PrimaryInd = "Y";
                    } else {
                        obj.PrimaryInd = "N";
                    }
                    SelectedCCValue.push(obj);
                }
            });
        });

        return SelectedCCValue;
    };

    //ddhiman added to highlight text in unit and rates - JIRA 4614
    $scope.selectAllContent = function ($event) {
        $event.target.select();
    };
    //End ddhiman

    $scope.GetLineItemsComplianceCodes = function (arr1, arr2) {
        $.each(arr2, function (index, item) {
            var result = $.grep(arr1, function (e) {
                return e.Code == item.Code;
            });
            if (result.length == 0) {
                arr1.push({
                    Code: item.Code,
                    Description: item.Description,
                    ReductionType: item.ReductionType,
                    Phase: item.Phase,
                    PrimaryInd: item.PrimaryInd,
                    UseMaxRateInd: item.UseMaxRateInd,
                    MaxRate: item.MaxRate,
                    UseMaxUnitsInd: item.UseMaxUnitsInd,
                    MaxUnits: item.MaxUnits,
                    Action: item.Action,
                    Type: item.Type,
                    RateIndicator: item.RateIndicator,
                    AuditedRate: item.AuditedRate,
                    AuditedUnits: item.AuditedUnits,
                    RatePercentage: item.RatePercentage,
                    UnitsPercentage: item.UnitsPercentage,
                    ComplianceAndReTypeCd: item.ComplianceAndReTypeCd,
                    ComplianceCd: item.ComplianceCd,
                    PreCodeInd: item.PreCodeInd,
                    ExistsIndicator: item.ExistsIndicator
                });
            }
        });
        arr1 = arr1.sort(function (a, b) {
            return a.Code - b.Code;
        });
        return arr1;
    };

    $scope.toggleFilterSort = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    };

    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    };

    $scope.adjustGridWidth = function () {
        LoadFRLineItems = false;
        var grid = $("#PanelLineItemGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };

}]);

function showAddNewTrackCode(Trackcodevalue, TrackcodeCd, TrackcodeDesc) {
    $(".Addtrackclass").css("display", "none");
    var scope = angular.element($('div[ng-controller="PanelLineItemsCtrl"]')).scope();
    var trackcode = 0;
    var trackcodeCd = 0;
    var trackcodeDesc = '';
    var TrackcodeHeader = "";
    if (Trackcodevalue !== '')
        trackcode = Trackcodevalue;
    if (TrackcodeCd !== '')
        trackcodeCd = TrackcodeCd;
    if (TrackcodeDesc !== '') {
        trackcodeDesc = TrackcodeDesc.split('-')[1];
    }
    if (Trackcodevalue !== '' && TrackcodeCd !== '' && TrackcodeDesc !== '') {
        IsEditTrackCodeClicked = "Y";
        TrackcodeHeader = scope.Labels.EditTrackCodeHeader;
    }
    else
        TrackcodeHeader = scope.Labels.AddTrackCodeHeader;
    localStorageService.add("TrackDesc", trackcodeDesc);
    if (typeof scope.modalInstance !== 'undefined') {
        scope.modalInstance.close();
    }
    var scope = angular.element($('div[ng-controller="PanelLineItemsCtrl"]')).scope();

    var injectitems = angular.element($('div[ng-controller="PanelLineItemsCtrl"]'));
    var injector = injectitems.injector();
    //get the service.
    var commonLssService = injector.get('commonLssService');
    var params = {
        "trackcode": trackcode, "trackcodeCd": trackcodeCd, "description": "", "MatterId": SelectedLineItem.MatterId, "InvoiceId": SelectedLineItem.InvoiceId
    };
    commonLssService.setPopupParameters(params);
    var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NewTrackCode.html?POPUP=true";
    commonLssService.showInModalWindow($("#dialogNewTrackCode"), scope.dialogNewTrackCode, TrackcodeHeader, _url, $(window).width() - 292 + "px", $(window).height() - 322 + "px", null, scope.NewTrackCodeClose);

}

function OpenOptionPopup(compcode, comptypecode) {
    var scope = angular.element($('div[ng-controller="PanelLineItemsCtrl"]')).scope();
    scope.selectedcompcode = compcode;
    scope.selectedcomptypecodes = null;
    scope.selectedcomptypecodes = comptypecode;
    var multiSelect = $("#lstCompCodes").data("kendoMultiSelect");
    scope.selectedcompcodes = multiSelect.value();
    var optionspopup = $('#optionspopup');
    optionspopup.modal('show');
    event.stopPropagation();
}
function onKeyPress(e) {
    if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
        return false;
    }
}

function ComplianceCodeValidation(element) {
    if (element.value.length > 0) {
        var complianceCodes = element.value.split(',');
        var compcodeDatasource = localStorageService.get("compcodeDatasource");
        if (complianceCodes.length > 0 && compcodeDatasource.length > 0) {
            if (!CheckArray(complianceCodes, compcodeDatasource, 'Code')) {
                $(element).addClass('notValidated');
            }
            else {
                $(element).removeClass('notValidated');
            }
        }
        else {
            $(element).removeClass('notValidated');
        }
    }
    else {
        $(element).removeClass('notValidated');
    }
}

function TrackCodeValidation(element) {
    if (element.value.length > 0) {
        var trackCodes = element.value.split(',');
        var trackcodeDatasource = localStorageService.get("trackcodeDatasource");
        if (trackCodes.length > 0 && trackcodeDatasource.length > 0) {
            if (!TrackCdCheckArray(trackCodes, trackcodeDatasource, 'TrackCd')) {
                $(element).addClass('notValidated');
            }
            else {
                $(element).removeClass('notValidated');
            }
        }
        else {
            $(element).removeClass('notValidated');
        }
    }
    else {
        $(element).removeClass('notValidated');
    }
}

function CheckArrayDuplicate(ccSelected, ccAll, field) {
    var returnValue = true;
    $.each(ccSelected, function (index, item) {
        var allitem = $.grep(ccAll, function (itemval) {
            return itemval.Code == item.trim();
        });
        if (allitem.length > 0) {
            returnValue = false;
        }
    });
    return returnValue;
}

function CheckArray(selected, all, field, phaseCd) {
    var returnValue = true;
    $.each(selected, function (index, item) {
        var allitem = $.grep(all, function (itemval) {
            return itemval.Code == item.trim();
        });
        if (allitem.length <= 0) {
            returnValue = false;
        }

        if ((phaseCd !== undefined && phaseCd === "RES") && (allitem.length > 0 && allitem[0].ReductionType === "FR")) {
            returnValue = false;
        }

    });
    return returnValue;
}
function TrackCdCheckArray(selected, all, field) {
    var returnValue = true;
    $.each(selected, function (index, item) {
        var allitem = $.grep(all, function (itemval) {
            return itemval.TrackCd == item;
        });
        if (allitem.length <= 0) {
            returnValue = false;
        }
    });
    return returnValue;
}

window.onhashchange = function () {
    $('.tooltip').hide();
}
