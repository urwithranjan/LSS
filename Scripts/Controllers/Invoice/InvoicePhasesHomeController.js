var currentUser = localStorageService.get("userProfileData").FirstName + " " + localStorageService.get("userProfileData").LastName;
lssMvcApp.controllerProvider.register("InvoicePhasesHomeCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', '$route', '$templateCache', '$filter', function ($scope, $controller, $http, $compile, commonLssService, $route, $templateCache, $filter) {
    updateTokens();
    commonLssService.setTitle("Invoice Phases Home");
    var applyFilter = 0;
    $scope.$on("$routeChangeStart", function (event) {
        confirmLeavePageInv(event, $scope.frmInvoicePhasesHome.$dirty, commonLssService.getTarget())
    });
    
    var NoDaysColumn = "NoDays";
    var AuditorColumn = "Auditor";
    var maxCountAssignAuditor;
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var SearchInvoiceID = localStorageService.get("SearchInvoiceID");
    var checkedIds = {};
    $scope.Labels = commonLssService.getCurrentLabels();
    var phaseCode = localStorageService.get("invPhaseCode");
    var InvoiceHomePagechanged = false;
    var colObj;
    var isDefaultSearch = true;
    var isLocateInvoiceClicked = false;
    var unassignedArray = [];
    var assignedArray = [];

    //Initialising the URL, phaseCode, and SelectedSortOrder
    var paramArray = location.hash.substr(1).split("?");
    if (paramArray.length > 1) {
        var invIdFromURL = paramArray[1].split("&")[1].split("=")[1];
        var phaseFromURL = paramArray[1].split("&")[2].split("=")[1];
    }

    if (phaseFromURL) {
        phaseCode = phaseFromURL;
        localStorageService.add("invPhaseCode", phaseFromURL);
    }

    if (invIdFromURL) {
        SearchInvoiceID = invIdFromURL;
    }


    $scope.searchSelectedValues = {};
    $scope.searchSelectedValues.divisions = [];
    $scope.searchSelectedValues.divisionOffices = [];
    $scope.searchSelectedValues.divisionOfficeStates = [];
    $scope.searchSelectedValues.listFirms = [];
    $scope.searchSelectedValues.firmOfficeStates = [];
    $scope.searchSelectedValues.groupBy = [];
    $scope.searchSelectedValues.sortOrder = "";
    $scope.SelectAllStatus = "NONE";
    $scope.SelectAllToggleText = $scope.Labels.spnSelectAll;
    localStorageService.add("invoiceSortList", "");
    localStorageService.add("invoiceLISortList", '');
    localStorageService.add("invoiceLISortListForTextArea", '');
    localStorageService.remove("sortingOrderArr");
    $scope.SortList = "";
    $scope.ApprovalProcessInd = 0;
    localStorageService.add("invoiceSortXml", "");
    $scope.RecScreen = "NA";
    $scope.filterForFirms = "";
    $scope.showGrid = true;
    $scope.showMessage = false;
    $scope.lastInvoice = false;
    var sortingOrderArr = [];
    var executionCycle = 0;

    $("#txtDataitem").keypress(function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "InvoiceID" || dataItem === "MatterID") {
            if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
                $("#errmsg").html("Digits Only").show().fadeOut("slow");
                return false;
            }
        }
        else if (e.which === 34) {
            return false;
        }
    });

    $("#txtDataitem").bind("paste", function (e) {
        var letters = /^[0-9]+$/;
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "InvoiceID" || dataItem === "MatterID") {
            var el = this;
            setTimeout(function () {
                if (!el.value.match(letters)) {
                    el.value = el.value.replace(/\D/g, '');
                    $("#errmsg").html("Digits Only").show().fadeOut("slow");
                }
            }, 0);
        }
        else {
            var el = this;
            setTimeout(function () {
                el.value = el.value.replace(/["]/g, '');
            }, 0);
        }
        return true;

    });


    $("#txtDataitem").keypress(function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "MatterID") {
            //var dataitem_len = txtDataitem.value;
            if (txtDataitem.value.length == 8 && e.which > 47 && e.which < 58) {
                $("#errmsg").html("Matter Id length exceeded").show().fadeOut("slow");
                return false;
            }
        }
    });

    $("#txtDataitem").bind("paste", function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "MatterID") {
            var el = this;
            var dataitem_len = el.value;
            setTimeout(function () {
                if (el.value.length > 8) {
                    el.value = el.value.replace(new RegExp(el.value.replace(dataitem_len, ''), 'g'), '');
                    $("#errmsg").html("Matter Id length exceeded").show().fadeOut("slow");
                }
            }, 0);
        }
        return true;
    });


    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });
    if (phaseCode == "IRE") {
        $('#divFinalization').show();
    } else {
        $('#divFinalization').hide();
    }

    GetInvoiceFilterDateRanges();

    //Start Amit Changes Performance
    $scope.GridSortData = [
        {
            key: "BaseAmount", Value: "base_amount"
        },
        {
            key: "Amount", Value: "original_amt"
        },
        {
            key: "MatterName", Value: "matter"
        },
        {
            key: "MatterID", Value: "matter_id"
        },
        {
            key: "Division", Value: "Division"
        },
        {
            key: "InvoiceID", Value: "invoice_id"
        },
        {
            key: "ClaimNo", Value: "claim_number"
        },
        {
            key: "AdjFullName", Value: "adjuster_full_name"
        },
        {
            key: "NoDays", Value: "no_days"
        },
        {
            key: "TotLineItems", Value: "total_line_items"
        },
        {
            key: "LineBussCode", Value: "line_of_business_cd"
        },
        {
            key: "CASE_TYPE_DESC", Value: "CASE_TYPE_DESC"
        },
        {
            key: "Firm", Value: "Firm"
        },
        {
            key: "CurrencyCd", Value: "currency_cd"
        },
        {
            key: "InvoiceDate", Value: "invoice_date"
        },
        {
            key: "ReceiptDate", Value: "receipt_date"
        },
        {
            key: "AppealDate", Value: "appeal_dt"
        },
        {
            key: "FinalizeDate", Value: "fin_dt"
        },
        {
            key: "MStatus", Value: "MStatus"
        },
        {
            key: "FirmInvoiceNo", Value: "firm_invoice_no"
        },
        {
            key: "TotalReviewedLineItems", Value: "Total_Reviewed_LineItems"
        },
        {
            key: "Auditor", Value: "Assigned_Auditor"
        },
        {
            key: "TotalAppealedLineItems", Value: "Total_Appealed_LineItems"
        }
    ]
    //End Amit Changes Performance
    $scope.focusOnFirmGrid = function () {
        if ($($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input') > 0)) {
            $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[0]).focus();
        }
    };

    $scope.GetSearchData = function () {
        var divlsts = "";
        var divOfflsts = "";
        var frmlsts = "";
        var divOffSts = "";
        var frmOffSts = "";
        var entryFltsDataItem = "";
        var dataItemValue = "";
        var recFromDate = "";
        var recToDate = "";
        var invFromDate = "";
        var invToDate = "";
        var filtertypevalue = "";
        var FinalizationFromDate = "";
        var FinalizationToDate = "";
        $scope.gridData.PageNumber;
        $scope.gridData.TotalRecordToFetch;
        var sGroupBy = "";
        isDefaultSearch = true;

        if (($scope.gridData.sort != undefined) && ($scope.gridData.sort.length != 0) && (applyFilter == 0)) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key == $scope.gridData.field) {
                        $scope.value = $scope.GridSortData[i].Value;
                        if (phaseCode == "IRE" || phaseCode == "RCO") {
                            $scope.value = $scope.value.replace("receipt_date", "receipt_dt");
                            $scope.value = $scope.value.replace("invoice_date", "invoice_dt");
                            $scope.value = $scope.value.replace("adjuster_full_name", "claim_rep_name");
                        }
                        break;
                    }
                }
                sortingOrderArr = [{ Sequence: 1, SortOrder: $scope.gridData.direction, InvoiceKey: $scope.value, InvoiceText: $scope.gridData.field }];
            }

            if ($('#receiptFrom')[0].value != '') {
                recFromDate = kendo.toString($('#receiptFrom')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if ($('#receiptTo')[0].value != '') {
                recToDate = kendo.toString($('#receiptTo')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if ($('#invoiceFrom')[0].value != '') {
                invFromDate = kendo.toString($('#invoiceFrom')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if ($('#invoiceTo')[0].value != '') {
                invToDate = kendo.toString($('#invoiceTo')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if ($('#FinalizationFrom')[0].value != '') {
                FinalizationFromDate = kendo.toString($('#FinalizationFrom')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if ($('#FinalizationTo')[0].value != '') {
                FinalizationToDate = kendo.toString($('#FinalizationTo')[0].value, "MM/dd/yyyy");
                isDefaultSearch = false;
            }
            if (recFromDate != "" && recToDate == "") {
                dateValidationMsg = $scope.Labels.ReceiptToDate;
            }
            else if (recFromDate == "" && recToDate != "") {
                dateValidationMsg = $scope.Labels.ReceiptFromDate;
            }
            else if (invFromDate != "" && invToDate == "") {
                dateValidationMsg = $scope.Labels.InvoiceToDate;
            }
            else if (invFromDate == "" && invToDate != "") {
                dateValidationMsg = $scope.Labels.InvoiceFromDate;
            }


            if (!jQuery.isEmptyObject(checkedIds)) {
                $scope.searchSelectedValues.listFirms = checkedIds;
            }
            else if (!jQuery.isEmptyObject($scope.searchSelectedValues.listFirms)) {
                var test = "";

                for (var i in $scope.searchSelectedValues.listFirms) {
                    test = $scope.searchSelectedValues.listFirms[i];

                    checkedIds[test] = true;
                }
            }
            $scope.searchSelectedValues.divisions = $("#divisionitems").data("kendoMultiSelect").value();
            $scope.searchSelectedValues.divisionOffices = $("#DivisionOfficeitems").data("kendoMultiSelect").value();
            $scope.searchSelectedValues.divisionOfficeStates = $("#DivisionOfficeStatesitems").data("kendoMultiSelect").value();
            $scope.searchSelectedValues.firmOfficeStates = $("#FirmOfficeStatesitems").data("kendoMultiSelect").value();

            var isUseORChecked = $('#chkUseOR').is(':checked');
            var UseORClause = "N";
            if (isUseORChecked === true) {
                UseORClause = "Y";
            }

            dataItemValue = EscapeSpecialChars($("#txtDataitem").val());
            dataItemValue = dataItemValue.replace("'", "''");
            dataItemValue = dataItemValue.replaceAll("[", "").replaceAll("]", "");
            dataItemValue = dataItemValue.trim();

            if (dataItemValue !== null && dataItemValue !== '') {
                isDefaultSearch = false;

                entryFltsDataItem = $("#listDataitem").val();

                $scope.searchSelectedValues.groupBy = [];
                if (typeof $scope.filterType === "undefined")
                    filtertypevalue = "";
                else
                    filtertypevalue = $scope.filterType;
            }
            if (typeof SearchInvoiceID !== "undefined" && SearchInvoiceID != null) {
                $("#txtDataitem").val(SearchInvoiceID);
                dataItemValue = SearchInvoiceID;
                $("#rdExact").prop("checked", true);
                entryFltsDataItem = 'InvoiceID';
                filtertypevalue = "e";
                localStorageService.remove("SearchInvoiceID")

            }

            if (typeof $scope.searchSelectedValues !== 'undefined') {
                if ($scope.searchSelectedValues.divisions.length > 0) {
                    divlsts = kendo.stringify($scope.searchSelectedValues.divisions).replace("[", "").replace("]", "");
                    isDefaultSearch = false;
                }
                if ($scope.searchSelectedValues.divisionOffices.length > 0) {
                    divOfflsts = kendo.stringify($scope.searchSelectedValues.divisionOffices).replace("[", "").replace("]", "");
                    isDefaultSearch = false;
                }
                if ($scope.searchSelectedValues.divisionOfficeStates.length > 0) {
                    divOffSts = kendo.stringify($scope.searchSelectedValues.divisionOfficeStates).replace("[", "").replace("]", "");
                    isDefaultSearch = false;
                }
                if ($scope.searchSelectedValues.firmOfficeStates.length > 0) {
                    frmOffSts = kendo.stringify($scope.searchSelectedValues.firmOfficeStates).replace("[", "").replace("]", "");
                    isDefaultSearch = false;
                }
                if ($scope.searchSelectedValues.groupBy.length > 0) {
                    sGroupBy = String($scope.searchSelectedValues.groupBy).replace("[", "").replace("]", "");
                }

                if (!jQuery.isEmptyObject($scope.searchSelectedValues.listFirms)) {

                    if (jQuery.isEmptyObject(checkedIds)) {
                        if ($scope.searchSelectedValues.listFirms.length > 0) {
                            frmlsts = kendo.stringify($scope.searchSelectedValues.listFirms).replace("[", "").replace("]", "");
                            isDefaultSearch = false;
                        }
                    }
                    else {
                        var frmlsts = [];
                        for (var i in checkedIds) {
                            if (checkedIds[i]) {
                                frmlsts.push(i);
                            }
                        }
                        if (frmlsts.length == 0) {
                            frmlsts = "";
                        } else {
                            frmlsts = frmlsts.toString();
                        }
                    }
                }
            }

            if (frmlsts !== null && frmlsts.trim() !== "" && frmlsts.length > 0) {
                isDefaultSearch = false;
            }

            if (isLocateInvoiceClicked) {
                $("#filterSortFin").css("background-color", "transparent");
                if (isDefaultSearch)
                    $("#locateFinInv").css("background-color", "transparent");
                else
                    $("#locateFinInv").attr('style', 'background-color: red !important');
            }
            else {
                $("#locateFinInv").css("background-color", "transparent");
                if (isDefaultSearch)
                    $("#filterSortFin").css("background-color", "transparent");
                else
                    $("#filterSortFin").attr('style', 'background-color: red !important');
            }

            if ($('#FinalizationFrom')[0].value == '') {
                return {
                    envId: localStorageService.get("userProfileData").EnvId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    companyId: localStorageService.get("userProfileData").CompanyId,
                    phaseCode: $scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined ? 'RCO' : phaseCode,
                    caseType: $scope.CaseType,
                    lineOfBusiness: $scope.LOBCode,
                    divisions: divlsts,
                    divOffices: divOfflsts,
                    firms: frmlsts,
                    divOfficeStates: divOffSts,
                    firmOfficeStates: frmOffSts,
                    strEntryFltsDataItem: entryFltsDataItem,
                    DataItemValue: dataItemValue,
                    receiptDateFrom: recFromDate,
                    receiptDateTo: recToDate,
                    invoiceDateFrom: invFromDate,
                    invoiceDateTo: invToDate,
                    dataItemFiltertype: filtertypevalue,
                    sortingOrder: sortingOrderArr,
                    pageNumber: $scope.gridData.PageNumber,
                    pageSize: $scope.gridData.TotalRecordToFetch,
                    groupBy: sGroupBy,
                    useORClause: UseORClause
                };
            }
            else {
                return {
                    envId: localStorageService.get("userProfileData").EnvId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    companyId: localStorageService.get("userProfileData").CompanyId,
                    phaseCode: $scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined ? 'RCO' : phaseCode,
                    caseType: $scope.CaseType,
                    lineOfBusiness: $scope.LOBCode,
                    divisions: divlsts,
                    divOffices: divOfflsts,
                    firms: frmlsts,
                    divOfficeStates: divOffSts,
                    firmOfficeStates: frmOffSts,
                    strEntryFltsDataItem: entryFltsDataItem,
                    DataItemValue: dataItemValue,
                    receiptDateFrom: recFromDate,
                    receiptDateTo: recToDate,
                    invoiceDateFrom: invFromDate,
                    invoiceDateTo: invToDate,
                    dataItemFiltertype: filtertypevalue,
                    sortingOrder: sortingOrderArr,
                    pageNumber: $scope.gridData.PageNumber,
                    pageSize: $scope.gridData.TotalRecordToFetch,
                    groupBy: sGroupBy,
                    useORClause: UseORClause,
                    FinalizationFromDate: FinalizationFromDate,
                    FinalizationToDate: FinalizationToDate
                };
            }
        };

    //ends here

    $scope.InvoiceGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Grid Export', 'theInvoiceGrid'));
    $scope.InvoiceGridOptions.autoBind = false;
    $scope.PopupIndicator = "POPUP";
    $scope.selectedCurrency = "";
    $scope.selectMatterId = "";
    $scope.selectDivisionId = "";
    $scope.selectFirmId = "";
    var selectValues;

    $scope.gridData =
    {
        PageNumber: 1,
        TotalRecordToFetch: $scope.InvoiceGridOptions.pageable.pageSize

    };
    var idField = "InvoiceID";
    var selectedOrders = [];
    var nonReordableColumn;
    $scope.InvoiceGridOptions.dataBound = function (e) {
        nonReordableColumn = e.sender.columns[0];
        $scope.SetFilterCateria();
        if (typeof $('.exportMenuTarget-theInvoiceGrid') === 'undefined' || $('.exportMenuTarget-theInvoiceGrid').length === 0) {
            commonLssService.CheckGrid('LSS Invoice Grid Export', 'theInvoiceGrid');
        }
        if ($scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined)
            this.hideColumn(NoDaysColumn);
        // if ((phaseCode == "IRE" || phaseCode == "RES") && $scope.IsAmerisure == "Y") {
        // jira - 7879 Auditor's Column needs to be added on QA Review phase similar to Resolution and Reconsideration.
      //  if (phaseCode == "IRE" || phaseCode == "RES" || phaseCode == "RVW" || phaseCode == "FIN") {
            if (phaseCode == "IRE" ||phaseCode == "RES"|| phaseCode == "RVW") {
            e.sender.columns.forEach(function (col) {
                if (col.field == "Auditor" && col.hidden == false)
                    this.showColumn(AuditorColumn);
            })
        }
        else this.hideColumn(AuditorColumn);
        if (phaseCode == "IRE") {
            e.sender.columns.forEach(function (col) {
                if (col.field == "AppealDate" && col.hidden == false)
                    this.showColumn("AppealDate");
            })
        }
        else this.hideColumn("AppealDate");
        if (phaseCode == "IRE") {
            e.sender.columns.forEach(function (col) {
                if (col.field == "FinalizeDate" && col.hidden == false)
                    this.showColumn("FinalizeDate");
            })
        }
        else this.hideColumn("FinalizeDate");
        if (phaseCode == "IRE") {
            e.sender.columns.forEach(function (col) {
                if (col.field == "TotalAppealedLineItems" && col.hidden == false)
                    this.showColumn("TotalAppealedLineItems");
            })
        }
        else this.hideColumn("TotalAppealedLineItems");
        var grid = e.sender;
        if (grid.dataSource.total() == 0 && flag == 0) {
            var colCount = grid.columns.length;
            $(e.sender.wrapper)
                .find('tbody')
                .append('<tr class="kendo-data-row"><td colspan="' + colCount + '" class="no-data">' + $scope.Labels.GridNoRecordFoundMsg2 + '</td></tr>');
        } else {
            selectValues = $("#listDisplay").data("kendoMultiSelect").value();
            if (selectValues.length != 0) {
                fHideDiv();
                fDisplayDiv(String(selectValues));
            }
            else {
                fShowDiv();
            }
        }
        var gridrows = $('#theInvoiceGrid').data('kendoGrid').table[0].rows;
        $.each(gridrows, function (index, item) {
            if (item.id == 'baseline') {
                if (index > 1 && item.offsetParent.rows[index - 1].id != '') {
                    $(item).hide();
                }
            }
        });

        if (grid.dataSource.total() > 0 && flag == 0 && $scope.showGrid === true) {
            $scope.DisableSelectAllBtn = false;
            $('#selectAllInvoices').css('opacity', '1');
        }
        else {
            $scope.DisableSelectAllBtn = true;
            $('#selectAllInvoices').css('opacity', '.5');
        }

        //Start Amit Changes Performance
        var items = grid.items();
        var itemsToSelect = [];
        items.each(function (idx, row) {
            var dataItem = grid.dataItem(row);
            if (dataItem != undefined) {
                if (selectedOrders[dataItem[idField]]) {
                    //itemsToSelect.push(row);
                    $(row).addClass("rowselected");
                }
            }
        });

        $scope.SelectAllStatus = "NONE";
        $scope.SelectAllToggleText = $scope.Labels.spnSelectAll;
        commonLssService.lssgridDatabound('theInvoiceGrid', e);

        let currentPage = localStorageService.get("InvoicePhaseHomeGridPage");
        if (localStorageService.get("InvoicePhaseHomeGridPageProceed") == "true" && typeof currentPage !== 'undefined' && currentPage != null) {
            localStorageService.remove("InvoicePhaseHomeGridPageProceed");
            localStorageService.remove("InvoicePhaseHomeGridPage");
            currentPage = parseInt(currentPage);
            $scope.InvoiceGridOptions.dataSource.page(currentPage);
        }
    };

    $scope.InvoiceGridOptions.columnMenuInit = function (e) {
        var menu = e.container.find(".k-menu").data("kendoMenu");
        menu.bind("select", function (e) {
            commonLssService.GetColumnToExistingCriteria(colObj, phaseCode);
        });
        if ($scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined)
            e.container.find('li[role="menuitemcheckbox"]:nth-child(' + NoDaysColumn + ')').remove();
        //if ((phaseCode == "IRE" || phaseCode == "RES") && $scope.IsAmerisure == "Y") {
       //if (phaseCode == "IRE" || phaseCode == "RES" || phaseCode == "RVW" || phaseCode == "FIN") {

        if (phaseCode == "IRE" || phaseCode == "RES" || phaseCode == "RVW") {
        } else {
            removeColumnsFromColumnMenu(["Auditor"], e);
        }
        if (phaseCode == "IRE") {
        } else {
            removeColumnsFromColumnMenu(["AppealDate"], e);
            removeColumnsFromColumnMenu(["FinalizeDate"], e);
        }
    }

    function removeColumnsFromColumnMenu(columns, eventArg) {
        var mylist = eventArg.container.find(".k-columns-item>ul li");
        var listitems = mylist.children('li').get();
        columns.forEach(function (col) {
            mylist.find("[data-field=" + col + "]").closest("li").addClass("hidden");
        })
    }

    var InvoiceGridpageSize = localStorageService.get("pageSize");
    var PageSizeForEmployee = localStorageService.get("pageSizeForEmployee");
    if (PageSizeForEmployee == localStorageService.get("userProfileData").EmployeeId) {
        if (InvoiceGridpageSize != null) {
            $scope.InvoiceGridOptions.pageable.pageSize = InvoiceGridpageSize
        }
        else {
            $scope.InvoiceGridOptions.pageable.pageSize = 100;
        }
    }
    else {
        $scope.InvoiceGridOptions.pageable.pageSize = 100;
    }

    $scope.InvoiceGridOptions.pageable.change = function (e) {
        InvoiceHomePagechanged = true;
    }

    localStorageService.remove("pageSize");
    localStorageService.remove("pageSizeForEmployee");
    $scope.InvoiceGridOptions.autoBind = false;

    var parentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.ExpandFilterInd = parentCoOptions[0].ExpandFilterSearchInd;
    $scope.TurnOffHoverHelpInInvoicePhases = parentCoOptions[0].TurnOffHoverHelpInInvoicePhases;

    //todo: LOB Code + CaseType Filter
    $.ajax({
        url: getLOBDivisionAPI,
        dataType: "json",
        data: {
            iEnvid: localStorageService.get("userProfileData").EnvId,
            iMatterId: -1,
            iDivision: -1
        },
        async: false,
        cache: false,
        success: function (result) {
            $scope.lobDataSource = result;
        },
        error: function (result) {
        }
    });

    $.ajax({
        url: getCaseTypesAPI,
        dataType: "json",
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId
        },
        async: false,
        cache: false,
        success: function (result) {
            $scope.caseTypeDataSource = result;
        },
        error: function (result) {
        }
    });

    $scope.IsAmerisure = "";
    $.ajax({
        url: checkCompanyNameForAuditorAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        async: true,
        success: function (result) {
            $scope.IsAmerisure = result;
        }
    });

    $scope.InvoiceGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $scope.gridData.PageNumber = options.data.page;
                $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                //Start Amit Changes Performance
                $scope.gridData.sort = options.data.sort;
                if ((options.data.sort != undefined) && (options.data.sort.length != 0)) {
                    $scope.gridData.direction = options.data.sort[0].dir;
                    $scope.gridData.field = options.data.sort[0].field;
                }

                //End Amit Changes Performance
                $.ajax({
                    url: getinvoicelistAPI,
                    data: JSON.stringify($scope.GetSearchData()),
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    async: true,
                    cache: false,
                    success: function (result) {
                        $scope.CurrentDataSourceData = result;
                        options.success(result);
                        applyFilter = 0;
                        $scope.DisableAsssignbtn = true;
                        $scope.DisableUnAsssignbtn = true;
                        $scope.DisableCancelRCObtn = true;
                        $scope.disableReconsider = true;
                        $scope.DisableReleasebtn = true;
                        $scope.disableFilterSort = false;
                        $('#filterSortFin').css('opacity', '1');
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                        SearchInvoiceID = null;
                        //Start Amit Changes Performance
                        if ($scope.gridData.sort != undefined && $scope.gridData.sort.length != 0) {
                            $scope.setColumns = false;
                            $scope.InvoiceFilterSelectedValues();
                        }

                        if ($scope.ExpandFilterInd == "N") {
                            $scope.closeFilter();
                        }
                        //End Amit Changes Performance

                        //To move to the top of the grid while navigating across pages.
                        var grid = $("#theInvoiceGrid").data("kendoGrid");
                        var gridgroups = grid.dataSource.group().length;
                        var rowIndex = 1;
                        var cellIndex = 1;
                        if (InvoiceHomePagechanged) {
                            if (gridgroups > 0) {
                                rowIndex = 1;
                                cellIndex = 2;
                            }
                            else {
                                rowIndex = 1;
                                cellIndex = 1;
                            }
                        }
                        else {
                            if (localStorageService.get("NavigateToLI") == "Yes")
                                rowIndex = parseInt(localStorageService.get("InvoiceHomepageRowIndex"), 10);

                            if (gridgroups > 0)
                                cellIndex = 2;
                            else
                                cellIndex = 1;
                        }

                        $(grid.tbody.find("tr").eq(rowIndex).find("td").eq(cellIndex)).closest("table").focus();
                        grid.editCell(grid.tbody.find("tr").eq(rowIndex).find("td").eq(cellIndex));
                        grid.closeCell();
                        InvoiceHomePagechanged = false;
                        //localStorageService.add("InvoiceHomepageRowIndex", 1);
                        //localStorageService.add("NavigateToLI", "No");

                        if (invIdFromURL) {
                            selectInvoice = [];
                            selectInvoice.push(invIdFromURL);
                            FinInvoiceComplete();
                        }
                    }
                    , error: function (result) {
                        bootbox.alert({
                            message: result.responseText,
                            title: $scope.Labels.MsgTitle
                        });
                    }
                });
            }
        },
        serverPaging: true,
        serverSorting: true,
        change: function () {
            var pageSize = $("#theInvoiceGrid").data("kendoGrid").dataSource._pageSize;
            localStorageService.add("pageSize", pageSize);
            localStorageService.add("pageSizeForEmployee", localStorageService.get("userProfileData").EmployeeId);
        },
        pageSize: $scope.InvoiceGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceID",
                fields: {
                    InvoiceDate: { type: "date" },
                    ReceiptDate: { type: "date" },
                    AppealDate: { type: "date" },
                    FinalizeDate: { type: "date" },
                    MatterName: { type: "string" },
                    MatterID: { type: "number" },
                    InvoiceID: { type: "number" },
                    AdjFullName: { type: "string" },
                    Firm: { type: "string" },
                    FirmGroupIndex: { type: "number" },
                    FirmID: { type: "string" },
                    NoDays: { type: "number" },
                    AssignInd: { type: "string" },
                    CheckedOutName: { type: "string" },
                    Total: { type: "number" }
                }
            },

            total: function (response) {

                if (response.length == 0)
                    return 0;
                else
                    return response[0].Total;
            }
        }
    });

      if ($scope.TurnOffHoverHelpInInvoicePhases == 'N') {
    var tooltip = $("#theInvoiceGrid").kendoTooltip({
        filter: ".k-grid-content td.hasTooltip ",
        position: "right",
        content: function (e) {
            var dataItem = $("#theInvoiceGrid").data("kendoGrid").dataItem(e.target.closest("tr"));
            var content = "<div class='textLeftAlign'>Matter Name: " + dataItem.MatterName + '<br/>';
            content = content + "Division: " + dataItem.Division + '<br/>';
            content = content + "Division Office: " + dataItem.DivisionOffice + '<br/>';
            content = content + "Firm: " + dataItem.Firm + '<br/>';
            content = content + "Firm Office: " + dataItem.FirmOffice + "</div>";
            return content;
        }
    }).data("kendoTooltip");
    }

    var timer = 0;
    var delay = 200;
    var prevent = false;
    var row;
    $('#theInvoiceGrid').on('click', 'table tr', function () {
        row = this;
        var grid = $("#theInvoiceGrid").data("kendoGrid");

        var item = grid.dataItem(row);
        if (item != undefined) {
            rowClick(row, item);
            rowselectevent(grid);
        }
    });

    function rowselectevent(grid) {
        var items = grid.items();
        items.each(function (idx, row) {
            var idValue = grid.dataItem(row).get(idField);
            var assignInd = grid.dataItem(row).get('AssignInd');
            if (row.className.indexOf("rowselected") >= 0) {
                selectedOrders[idValue] = true;
                if ($scope.SelectAllStatus === "SELECTALL") {
                    selectInvoice.push(idValue);
                    if (assignInd === 'N') unassignedArray.push(idValue);
                    else assignedArray.push(idValue);
                }
            } else if (selectedOrders[idValue]) {
                delete selectedOrders[idValue];
            }
        });
    }
    //Amit End Changes

    $('#theInvoiceGrid').on('dblclick', 'table tr', function () {
        $(".k-tooltip").hide();
        $(".k-animation-container").hide();
        row = this;
        var grid = $("#theInvoiceGrid").data("kendoGrid");
        var item = grid.dataItem(row);
        if (item != undefined) {
            localStorageService.add("InvoiceHomepageRowIndex", row.rowIndex);
            dblClick(row, item);
        }
    });

    $scope.filterFirms = function () {

        var grid = $('#firmsgrid').data('kendoGrid');

        var ds = $("#firmsgrid").data("kendoGrid").dataSource;

        ds.filter([

            {
                "field": "FirmName",
                "operator": "startswith",
                "value": $scope.filterForFirms.toLowerCase()
            }
        ]);

    }

    $scope.InvoiceGridOptions.filterable = true;
    $scope.InvoiceGridOptions.groupable = false;

    $scope.listDivisionOfficesOptions = {
        dataTextField: "DivOfficeName",
        dataValueField: "DivOfficeId",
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

    $scope.listDivisionOfficeStatesOptions = {
        dataTextField: "DivOfficeStateName",
        dataValueField: "DivOfficeStateId",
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

    $scope.listFirmOfficeStatesOptions = {
        dataTextField: "FirmOfficeStateName",
        dataValueField: "FirmOfficeStateId",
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

    $scope.Labels.FilterCriteria = $scope.Labels.HomePageFiltercriteria;

    switch (phaseCode) {
        case "ANA":
            {
                $("#headertxt").text($scope.Labels.Analysis);
                $scope.showAnalyse = true;
                $scope.disableAnalyse = true;
                $('#analyseInv').css('opacity', '.5');
                $scope.showAssign = false;
                $scope.showUnAssign = false;
                $scope.DisableAsssignbtn = true;
                $scope.DisableReleasebtn = true;
                $('#releaseInvoice').css('opacity', '.5');
                $('#assignAuditor').css('opacity', '.5');
                $scope.DisableUnAsssignbtn = true;
                $('#unassignAuditor').css('opacity', '.5');
                $scope.showSelectAll = true;
                $scope.DisableSelectAllBtn = true;
                $('#selectAllInvoices').css('opacity', '.5');
                break;
            }
        case "RVW":
            {
                $("#headertxt").text($scope.Labels.QAReview);
                $scope.showReset = true;
                $scope.showReview = true;
                $scope.disableReset = true;
                $scope.showAssign = false;
                $scope.showUnAssign = false;
                $scope.disableReview = true;
                $scope.DisableReleasebtn = true;
                $('#releaseInvoice').css('opacity', '.5');
                $('#assignAuditor').css('opacity', '.5');
                $scope.DisableUnAsssignbtn = true;
                $('#unassignAuditor').css('opacity', '.5');
                $('#resetPrev').css('opacity', '.5');
                $('#reviewInv').css('opacity', '.5');
                break;
            }
        case "RES":
            {
                $("#headertxt").text($scope.Labels.Resolution);
                $scope.showReset = true;
                $scope.showResolve = true;
                $scope.showAssign = false;
                $scope.showUnAssign = false;
                $scope.disableReset = true;
                $scope.disableResolve = true;
                $scope.DisableReleasebtn = true;
                $('#releaseInvoice').css('opacity', '.5');
                $('#resetPrev').css('opacity', '.5');
                $('#assignAuditor').css('opacity', '.5');
                $scope.DisableUnAsssignbtn = true;
                $('#unassignAuditor').css('opacity', '.5');
                $('#resolveLineItems').css('opacity', '.5');
                break;
            }
        case "FIN":
            {
                $("#headertxt").text($scope.Labels.Finalization);
                $scope.showViewRecap = true;
                $scope.showEditRecap = true;
                $scope.showWithoutRecap = false;
                $scope.showReset = true;
                $scope.disableWithoutRecap = true;
                $scope.disableViewRecap = true;
                $scope.disableEditRecap = true;
                $scope.disableReset = true;
                $scope.DisableReleasebtn = true;
                $('#releaseInvoice').css('opacity', '.5');
                $('#resetPrev').css('opacity', '.5');
                $('#viewRecap').css('opacity', '.5');
                $('#editRecap').css('opacity', '.5');
                $('#withoutRecap').css('opacity', '.5');

                break;
            }
        case "IRE":
            {
                $("#headertxt").text($scope.Labels.Reconsideration);
                $scope.showReconsider = true;
                $scope.showCancel = true;
                $scope.disableLocate = true;
                $scope.disableCancel = true;
                $scope.showAssign = false;
                $scope.showUnAssign = false;
                $scope.DisableReleasebtn = true;
                $scope.DisableCancelRCObtn = true;
                $scope.disableReconsider = true;
                $scope.showFilterSort = true;
                $scope.showLocateFinalizedInvoice = true;
                $scope.RecScreen = "Filter";
                $('#releaseInvoice').css('opacity', '.5');
                $('#assignAuditor').css('opacity', '.5');
                $scope.DisableUnAsssignbtn = true;
                $('#unassignAuditor').css('opacity', '.5');
                $('#cancelInv').css('opacity', '.5');
                break;
            }
    }
    var flag = 0;
    $scope.expandPanelBar = function (screen) {
        flag = 1;
        $scope.previousScreen = $scope.RecScreen;
        $scope.RecScreen = screen;

        if (screen == 'Filter') {
            isLocateInvoiceClicked = false;
            $scope.Labels.FilterCriteria = $scope.Labels.HomePageFiltercriteria;
            if (phaseCode == "IRE") {
                $scope.showCancel = true;
                $('#headertxt').text($scope.Labels.Reconsideration);
            }
        }
        else if (screen == 'LocateInvoice') {
            isLocateInvoiceClicked = true;
            $scope.Labels.FilterCriteria = $scope.Labels.HomePageFiltercriteriaLocate;
            $scope.showCancel = false;
            $scope.gridData.sort = [];
        }
        if (phaseCode == "IRE" && $scope.RecScreen != $scope.previousScreen) {
            $("#theInvoiceGrid").data('kendoGrid').dataSource.data([]);
            $scope.setColumns = false;
            $scope.InvoiceFilterSelectedValues();
            if ($("#wrapper").hasClass("toggled")) {
                $("#wrapper").removeClass("toggled")
            }
        }
        else {
            $("#wrapper").toggleClass("toggled");
        }

    }



    $scope.showUserMsg = function () {
        showLssNotification('', $scope.Labels.UserMsg, 'warning');
    }

    // Start: Get Indicator to show "Send Invoice W/o Recap Letter"
    $scope.getRecapShowInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: Env,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "../_LaHtml/invoicePhaseTransponder2.htm?component=FIN",
            },
            async: true,
            success: function (result) {
                var i = 0;
                result = JSON.parse(angular.toJson(result.Table));
                for (i = 0; i < result.length; i++) {
                    if (result[i].function_key.toUpperCase() == "COMPLETE_INVOICE_WITHOUT_RECAP") {
                        $scope.showWithoutRecap = true;
                        break;
                    }
                    else {
                        $scope.showWithoutRecap = false;
                    }
                }
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
    };

    if (phaseCode == "FIN") {
        $scope.getRecapShowInd();
    }
    //End: Get Indicator to show "Send Invoice W/o Recap Letter"

    // Start: Get Indicator to show "Assign Auditor for Invoice"
    $scope.getAuditorAssignInd = function () {
        var MaintenanceProcessOptionsResult = commonLssService.getMaintenanceProcessOptions("ANA");
        var i = 0;
        MaintenanceProcessOptionsResult = JSON.parse(angular.toJson(MaintenanceProcessOptionsResult.Table));
        for (i = 0; i < MaintenanceProcessOptionsResult.length; i++) {
            if (MaintenanceProcessOptionsResult[i].function_key.toUpperCase() == "ASSIGN_AUDITOR") {
                $scope.showAssign = true;
                $scope.showUnAssign = true;
                break;
            }
            else {
                $scope.showAssign = false;
                $scope.showUnAssign = false;
            }
        }
    };

    if (phaseCode == "ANA" || phaseCode == "RES" || phaseCode == "IRE" || phaseCode == "RVW") {
        $scope.getAuditorAssignInd();
    }
    //End: Get Indicator to show "Assign Auditor for Invoice"

    $scope.resetInvoicePhase = function () {

        var invIds = "";
        if (selectInvoice.length > 0) {
            for (var i = 0; i < selectInvoice.length; i++) {
                if (i === 0) {
                    invIds = selectInvoice[i];
                }
                else {
                    invIds = invIds + "~" + selectInvoice[i]
                }
            }
        }

        var params = { "invIds": invIds.toString() };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesHome/ResetInvToPrevPhase.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.ModalHDRInvoiceResetPhase, _url, $(window).width() - 700 + "px", $(window).height() - 350 + "px", null, $scope.onResetClose);
    }

    $scope.onResetClose = function () {
        var currentPageTemplate = $route.current.templateUrl;
        $templateCache.remove(currentPageTemplate);
        $route.reload();
    }

    $scope.clearFilter = function () {
        $('#cboLOB').data("kendoComboBox").select(-1);
        $('#cboCaseType').data("kendoComboBox").select(-1);
        $scope.CaseType = "";
        $scope.LOBCode = "";

        $("#filterSortFin").css("background-color", "transparent");
        $("#locateFinInv").css("background-color", "transparent");
        selectedOrders = [];
        if (typeof $scope.searchSelectedValues !== 'undefined') {
            $('#divisionitems').data("kendoMultiSelect").value([]);
            $scope.searchSelectedValues.divisions = [];
            $('#divisionHeader').prop("checked", false);
            $('#divisionitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").removeAttr('checked');
            });
            $('#DivisionOfficeitems').data("kendoMultiSelect").value([]);
            $scope.searchSelectedValues.divisionOffices = [];
            $('#DivisionOfficeHeader').prop("checked", false);
            $('#DivisionOfficeitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").removeAttr('checked');
            });
            var DivisionOfficeMultiSelect = $('#DivisionOfficeitems').data("kendoMultiSelect");
            DivisionOfficeMultiSelect.dataSource.data($scope.dsDivisionOffices);
            $('#DivisionOfficeStatesitems').data("kendoMultiSelect").value([]);
            $scope.searchSelectedValues.divisionOfficeStates = [];
            $('#DivisionOfficeStatesHeader').prop("checked", false);
            $('#DivisionOfficeStatesitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").removeAttr('checked');
            });
            $('#FirmOfficeStatesitems').data("kendoMultiSelect").value([]);
            $scope.searchSelectedValues.firmOfficeStates = [];
            $('#FirmOfficeStatesHeader').prop("checked", false);
            $('#FirmOfficeStatesitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").removeAttr('checked');
            });

            $scope.searchSelectedValues.listFirms = [];
            checkedIds = {};

            $('.k-checkbox').each(function (idx, item) {
                if ($(item).closest('tr').is('.k-state-selected')) {
                    $(item).click();
                }
            });

            if ($('#header-chb')[0].checked) {
                $('#header-chb')[0].click();
            }

            $scope.searchSelectedValues.sortBy = [];
        }
        $("#chkUseOR").prop("checked", false);
        $('#receiptFrom').data('kendoDatePicker').value("");
        $('#receiptTo').data('kendoDatePicker').value("");
        $('#invoiceFrom').data('kendoDatePicker').value("");
        $('#invoiceTo').data('kendoDatePicker').value("");

        $('#receiptFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#receiptTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#invoiceFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#invoiceTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $("#txtDataitem")[0].value = "";

        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);

        var comboSelect = $('#listDataitem').data("kendoComboBox");
        comboSelect.value([]);

        var multiSelect = $('#listDisplay').data("kendoMultiSelect");
        multiSelect.value([]);
        $('#FinalizationFrom').data('kendoDatePicker').value("");
        $('#FinalizationTo').data('kendoDatePicker').value("");
        $('#filterFirms').val("");
        $scope.filterForFirms = "";
        $scope.filterFirms();
        $scope.sortDirection = "asc";
        $scope.selectMatterId = "";
        $scope.selectDivisionId = "";
        $scope.selectFirmId = "";
    }

    $scope.InvoiceFilterActualValues = function () {
        var result = commonLssService.getInvoiceFilterActualValues(phaseCode);
        selectLoad(result);

    }

    $scope.InvoiceFilterActualValues();
    var formats = ["MM/DD/YYYY"];

    function leftPad(number, targetLength) {
        var output = number + '';
        while (output.length < targetLength) {
            output = '0' + output;
        }
        return output;
    }
    function buildcorrectDate(dateformat) {
        var date = leftPad((dateformat.split('/')[1]), 2);
        var month = leftPad((dateformat.split('/')[0]), 2);
        var Year = (dateformat.split('/')[2]);
        return (month + '/' + date + '/' + Year);
    }

    $scope.loadInvoiceGrid = function () {
        var ValidDateError = false;

          if ($("#listDataitem").val() == "MatterID" && $("#txtDataitem").val().trim().length > 8) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, 'Length of Matter Id cannot be greater 8 digits');
            return;
        }

        if ($('#receiptFrom')[0].value != '') {
            if (!moment(buildcorrectDate($('#receiptFrom')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Receipt From field  must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }
        if ($('#receiptTo')[0].value != '') {
            if (!moment(buildcorrectDate($('#receiptTo')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Receipt To field must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }

        if ($('#invoiceFrom')[0].value != '') {
            if (!moment(buildcorrectDate($('#invoiceFrom')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Invoice From field  must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }
        if ($('#invoiceTo')[0].value != '') {
            if (!moment(buildcorrectDate($('#invoiceTo')[0].value), formats, true).isValid()) {
                showLssNotification('Info', "Invoice To field must be a valid date.", 'error');
                ValidDateError = true;
                return
            }
        }
        if (($('#receiptFrom')[0].value != '') && ($('#receiptTo')[0].value != '')) {
            var receiptfromdate = new Date(($('#receiptFrom')[0].value));
            var receipttodate = new Date(($('#receiptTo')[0].value));
            if (receiptfromdate > receipttodate) {
                ValidDateError = true;
                showLssNotification('Info', "Receipt To must be greater than  Receipt From field.", 'error');
            }
        }
        if (($('#invoiceFrom')[0].value != '') && ($('#invoiceTo')[0].value != '')) {
            var invoicefromdate = new Date(($('#invoiceFrom')[0].value));
            var invoicetodate = new Date(($('#invoiceTo')[0].value));
            if (invoicefromdate > invoicetodate) {
                ValidDateError = true;
                showLssNotification('Info', "Invoice To field must be greater than Invoice From field.", 'error');
            }
        }
        flag = 0;
        applyFilter = 1;
        selectedOrders = [];
        if (ValidDateError == false) {
            $scope.InvoiceGridOptions.dataSource.page(1);
            RefreshInvoiceGrid();
            $scope.InvoiceGridOptions.autoBind = true;
            $("#wrapper").removeClass("toggled");

        }

        if (isLocateInvoiceClicked) {
            $("#filterSortFin").css("background-color", "transparent");
            if (isDefaultSearch)
                $("#locateFinInv").css("background-color", "transparent");
            else
                $("#locateFinInv").attr('style', 'background-color: red !important');
        }
        else {
            $("#locateFinInv").css("background-color", "transparent");
            if (isDefaultSearch)
                $("#filterSortFin").css("background-color", "transparent");
            else
                $("#filterSortFin").attr('style', 'background-color: red !important');
        }
    };

    function bCleanFilter() {
        if (($('#receiptFrom')[0].value == "") && ($('#receiptTo')[0].value == "") && ($('#invoiceFrom')[0].value == "") && ($('#invoiceTo')[0].value == "") &&
            ($('#listDivision')[0].value == "") && ($('#listDivisionOffice')[0].value == "") &&
            ($('#listDivisionOfficeStates')[0].value == "") && ($('#listFirmOfficeStates')[0].value == "") && ($('#listFirms')[0].value == "") &&
            ($("#rdBegin").prop('checked') == false) && ($("#rdContain").prop('checked') == false) && ($("#rdExact").prop('checked') == false) &&
            ($('#listDataitem')[0].value == "") && ($('#txtSortitem')[0].value == ""))
            return true;
        else
            return false;
    }
    //dataBound: gridDataBound,
    $scope.InvoiceGridOptions.selectable = "row";
    function gridDataBound(e) {
        var grid = e.sender;
        if (grid.dataSource.total() == 0 && flag == 0) {
            var colCount = grid.columns.length;
            $(e.sender.wrapper)
                .find('tbody')
                .append('<tr class="kendo-data-row"><td colspan="' + colCount + '" class="no-data">' + $scope.Labels.GridNoRecordFoundMsg + '</td></tr>');
        }
    };
    var ds; var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };

    function LoadDivisionOfficeMultiSelectControl(selectedDivs) {
        if (selectedDivs.length > 0) {
            angular.forEach(selectedDivs, function (value, key) {
                $scope.dsOfficesByDivs = $scope.dsDivisionOffices.filter(x => x.DivisionId == value);
                if (key == 0) {
                    $scope.dsOfficesByDivision = $scope.dsOfficesByDivs;
                }
                else {
                    angular.forEach($scope.dsOfficesByDivs, function (offByDiv, key1) {
                        $scope.dsOfficesByDivision.push(offByDiv);
                    });
                }
            });
        }
        else {
            $scope.dsOfficesByDivision = $scope.dsDivisionOffices;
        }
        //start Add code remove the offices which are not in the datasources
        var values = $("#DivisionOfficeitems").data("kendoMultiSelect").value();
        if (values.length > 0) {
            var valobj = values;
            angular.forEach(values, function (value, key) {
                var x = $scope.dsOfficesByDivision.findIndex(x => x.DivOfficeId == value);
                if (x == -1)
                    valobj.splice(key, 1);
            });
            $("#DivisionOfficeitems").data("kendoMultiSelect").value(valobj);
        }
        //End

        var DivisionOfficeMultiSelect = $('#DivisionOfficeitems').data("kendoMultiSelect");
        DivisionOfficeMultiSelect.dataSource.data($scope.dsOfficesByDivision);
    }

    function bindDivisionMultiSelectControl() {
        let tempObj = $('#divisionitems_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#divisionitems_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#divisionitems").kendoMultiSelect({
            dataTextField: "DivisionName",
            dataValueField: "DivisionId",
            loadOnDemandSettings: {
                enabled: true
            },
            autoBind: false,
            dataSource: $scope.dsDivisions,
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
                LoadDivisionOfficeMultiSelectControl(this.value());
            },
            itemTemplate: "<input type='checkbox' /> #:data.DivisionName#",
            headerTemplate: "<div><input type='checkbox' id='divisionHeader' /><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
                LoadDivisionOfficeMultiSelectControl(this.value());
            },
            open: function () {
                let items = this.ul.find("li");
                let selected = $("#divisionitems").data("kendoMultiSelect").value();

                if (selected.length == items.length) {
                    $('#divisionHeader').prop("checked", true);
                } else {
                    $('#divisionHeader').prop("checked", false);
                }
            }
        });

        $(document).on('click', '.k-clear-value', function () {

            $("#divisionHeader").prop('checked', false);
            $("#DivisionOfficeHeader").prop('checked', false);
            $("#DivisionOfficeStatesHeader").prop('checked', false);
            $("#FirmOfficeStatesHeader").prop('checked', false);

        });

        $(document).off('click', '#divisionHeader');
        $(document).on('click', '#divisionHeader', function () {
            if ($(this).is(':checked')) {
                $('#divisionitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#divisionitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#divisioncontainerDiv').keydown(function (e) {
            $("#divisionHeader").attr("checked", false);
        });
    }

    function bindDivisionOfficeMultiSelectControl() {
        let tempObj = $('#DivisionOfficeitems_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#DivisionOfficeitems_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#DivisionOfficeitems").kendoMultiSelect({
            dataTextField: "DivOfficeName",
            dataValueField: "DivOfficeId",
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            dataSource: $scope.dsDivisionOffices,
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.DivOfficeName#",
            headerTemplate: "<div><input type='checkbox' id='DivisionOfficeHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
            }
        });

        $(document).off('click', '#DivisionOfficeHeader');
        $(document).on('click', '#DivisionOfficeHeader', function () {
            if ($(this).is(':checked')) {
                $('#DivisionOfficeitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#DivisionOfficeitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#DivisionOfficecontainerDiv').keydown(function (e) {
            $("#DivisionOfficeHeader").attr("checked", false);
        });
    }

    function bindDivisionOfficeStatesMultiSelectControl() {
        let tempObj = $('#DivisionOfficeStatesitems_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#DivisionOfficeStatesitems_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#DivisionOfficeStatesitems").kendoMultiSelect({
            dataTextField: "DivOfficeStateName",
            dataValueField: "DivOfficeStateId",
            loadOnDemandSettings: {
                enabled: true
            },
            autoBind: false,
            dataSource: $scope.dsDivisionOfficeStates,
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.DivOfficeStateName#",
            headerTemplate: "<div><input type='checkbox' id='DivisionOfficeStatesHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function (e) {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
            }
        });

        $(document).off('click', '#DivisionOfficeStatesHeader');
        $(document).on('click', '#DivisionOfficeStatesHeader', function () {
            if ($(this).is(':checked')) {
                $('#DivisionOfficeStatesitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#DivisionOfficeStatesitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#DivisionOfficeStatescontainerDiv').keydown(function (e) {
            $("#DivisionOfficeStatesHeader").attr("checked", false);
        });
    }

    function bindFirmOfficeStatesMultiSelectControl() {
        let tempObj = $('#FirmOfficeStatesitems_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#FirmOfficeStatesitems_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#FirmOfficeStatesitems").kendoMultiSelect({
            dataTextField: "FirmOfficeStateName",
            dataValueField: "FirmOfficeStateId",
            loadOnDemandSettings: {
                enabled: true
            },
            autoBind: false,
            dataSource: $scope.dsFirmOfficeStates,
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.FirmOfficeStateName#",
            headerTemplate: "<div><input type='checkbox' id='FirmOfficeStatesHeader'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
            }
        });

        $(document).off('click', '#FirmOfficeStatesHeader');
        $(document).on('click', '#FirmOfficeStatesHeader', function () {
            if ($(this).is(':checked')) {
                $('#FirmOfficeStatesitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#FirmOfficeStatesitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#FirmOfficeStatescontainerDiv').keydown(function (e) {
            $("#FirmOfficeStatesHeader").attr("checked", false);
        });
    }

    function bindFirmMultiSelectControl() {

        var firmsgrid = $("#firmsgrid").kendoGrid({
            loadOnDemandSettings: {
                enabled: true
            },
            dataSource: $scope.dsFirm,
            dataBound: onDataBoundFirmsGrid,
            pageable: false,
            selectable: true,
            filterable: false,
            sortable: false,
            scrollable: false,
            autoBind: false,
            columns: [
                //define template column with checkbox and attach click event handler
                {
                    title: 'Select All',
                    headerTemplate: '<div style="text-align: center;"><input type="checkbox" id="header-chb" class="k-checkbox" style="-webkit-appearance: checkbox !important;"><label class ="k-checkbox-label" for="header-chb" style="margin-top: -5px;"></label></div>',
                    template: function (dataItem) {
                        if (checkedIds[dataItem.FirmId])
                            return '<input type="checkbox" id="' + dataItem.FirmId + '" class="k-checkbox" checked><label class ="k-checkbox-label" for="' + dataItem.FirmId + '"></label>'
                        else
                            return '<input type="checkbox" id="' + dataItem.FirmId + '" class="k-checkbox"><label class ="k-checkbox-label" for="' + dataItem.FirmId + '"></label>'

                    },
                    width: 40
                },
                {
                    field: "FirmName",
                    title: $scope.Labels.InvHomeFirms
                }
            ],
            editable: "inline"
        }).data("kendoGrid");
        firmsgrid.table.toggleClass('k-selectable');
        firmsgrid.table.on("click", ".k-checkbox", selectRow);
        firmsgrid.table.on("keydown", onGridKeydown);
        $('#header-chb').change(function (ev) {

            var checked = ev.target.checked;
            $('.k-checkbox').each(function (idx, item) {
                if (item.id != "header-chb") {
                    if (checked) {
                        if (!($(item).closest('tr').is('.k-state-selected'))) {
                            $(item).click();
                        }
                    } else {
                        if ($(item).closest('tr').is('.k-state-selected')) {
                            $(item).click();
                        }
                    }
                }
            });

        });
    }

    function onGridKeydown(e) {
        if (!e.shiftKey) {
            if (e.keyCode === kendo.keys.TAB) {
                e.keyCode = 0;
                var count = $($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input').length;
                if ($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input').length > 0) {
                    $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[count - 1]).focusout(function () {
                        $('#submit').focus();
                    });
                }
                return;
            }
        }
    }

    //on click of the checkbox:
    function selectRow() {
        var checked = this.checked,
            row = $(this).closest("tr"),
            grid = $("#firmsgrid").data("kendoGrid"),
            dataItem = grid.dataItem(row);

        checkedIds[dataItem.FirmId] = checked;
        if (checked) {
            //-select the row
            row.addClass("k-state-selected");
        } else {
            //-remove selection
            row.removeClass("k-state-selected");
        }
    }

    function onDataBoundFirmsGrid(e) {
        var view = this.dataSource.view();
        for (var i = 0; i < view.length; i++) {
            if (checkedIds[view[i].id]) {
                this.tbody.find("tr[data-uid='" + view[i].uid + "']")
                    .addClass("k-state-selected")
                    .find(".checkbox")
                    .attr("checked", "checked");
            }
        }
    }

    function selectLoad(result) {
        maxCountAssignAuditor = result.maxCountAssignAuditor;
        $scope.dsDivisions = result.Divisions;
        $scope.dsDivisionOffices = result.DivisionOffices;
        $scope.dsDivisionOfficeStates = result.DivOfficeStates;
        $scope.dsFirmOfficeStates = result.FirmOfficeStates;
        var FirmbyName = (result.Firms).slice(0);

        $scope.dsFirm = new kendo.data.DataSource({
            data: FirmbyName,
            schema: {
                model: {
                    fields: {
                        FirmId: {
                            type: "number"
                        },
                        FirmName: {
                            type: "string"
                        }
                    }
                }
            }
        });
        bindDivisionMultiSelectControl();
        bindDivisionOfficeMultiSelectControl();
        bindDivisionOfficeStatesMultiSelectControl();
        bindFirmOfficeStatesMultiSelectControl();
        bindFirmMultiSelectControl();
    }

    $scope.InvoiceGridOptions.columns = [

        {
            filterable: false, template: $('#lockTemplate').html(), attributes: {
                "class": "lockColWidth"
            },
            headerAttributes: {
                "class": "lockColWidth"
            }, width: "30px"
        },
        {
            field: "InvoiceDate", title: $scope.Labels.InvHomeGrdDate, width: "6%", filterable: false, template: "#:kendo.toString(kendo.parseDate(InvoiceDate, 'MM/dd/yyyy'), 'MM/dd/yyyy')#", minScreenWidth: mobileWidth, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "FirmGroupIndex",
            title: "FirmIndex",
            groupHeaderTemplate: function (data) {
                let returnFirm = '';
                if (typeof $scope.CurrentDataSourceData !== 'undefined') {
                    let dataItem = $scope.CurrentDataSourceData.find(function (item) {
                        return item.FirmGroupIndex === data.value;
                    });
                    if (typeof dataItem !== 'undefined') {
                        returnFirm = dataItem.Firm;
                    }
                }
                return 'Firm: ' + returnFirm;
            },
            hidden: true,
            menu: false,
            width: "1px"
        },
        {
            field: "ReceiptDate", title: $scope.Labels.InvHomeGrdRec, width: "6%", filterable: false, template: "#:kendo.toString(kendo.parseDate(ReceiptDate, 'MM/dd/yyyy'), 'MM/dd/yyyy')#", attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        { field: "AppealDate", title: $scope.Labels.InvHomeAppealDate, width: "5%", filterable: false, template: "#= (AppealDate === null?' ':kendo.toString(kendo.parseDate(AppealDate), 'MM/dd/yyyy'))#", minScreenWidth: tabletWidth },

        { field: "FinalizeDate", title: $scope.Labels.InvHomeFinalizeDate, width: "5%", filterable: false, template: "#= (FinalizeDate === null?' ':kendo.toString(kendo.parseDate(FinalizeDate), 'MM/dd/yyyy'))#", minScreenWidth: tabletWidth },

        {
            field: "Amount", title: $scope.Labels.InvHomeGrdAmt, width: '6%', filterable: false, minScreenWidth: mobileWidth, format: "{0:n2}", attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        { field: "MatterName", title: $scope.Labels.InvHomeGrdMatName, width: '12%', attributes: { "class": "hasTooltip nowrap" }, filterable: false, minScreenWidth: mobileWidth },
        {
            field: "MatterID", title: $scope.Labels.InvHomeGrdMatID, width: '5%', filterable: false, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "Division", title: $scope.Labels.InvHomeGrdDivName, width: '12%', filterable: false, attributes: {
                "class": "textalignleft"
            },

            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "InvoiceID", title: $scope.Labels.InvHomeGrdInvID, width: "5%", filterable: false, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "ClaimNo", title: $scope.Labels.InvHomeGrdClmNo, width: '7%', filterable: false, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "AdjFullName", title: $scope.Labels.InvHomeGrdClmRp, width: "8%", filterable: false, minScreenWidth: mobileWidth, attributes: {
                "class": "nowrap"
            },
        },
        { field: "Firm", title: $scope.Labels.InvHomeGrdFirm, hidden: true, menu: false, width: "1px", filterable: false, attributes: { "class": "hasTooltip nowrap" } },
        {
            field: "FirmInvoiceNo", title: $scope.Labels.InvHomeGrdInvNo, width: "7%", filterable: false, minScreenWidth: mobileWidth, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "NoDays", title: $scope.Labels.InvHomeGrdDays, width: '5%', template: '#if(NoDays > FirmReplyDays){#  <span style="color:red">#:NoDays#</span>    #}    else {# <span>#:NoDays#</span>    #} #', filterable: false, minScreenWidth: mobileWidth, attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        {
            field: "TotLineItems", title: $scope.Labels.InvHomeGrdTotLine, width: "4%", filterable: false, minScreenWidth: mobileWidth, width: '8%', attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        { field: "LineBussCode", title: $scope.Labels.InvHomeGrdLOB, filterable: false, width: '4%' },
        { field: "CASE_TYPE_DESC", title: "case type", filterable: false, width: '4%' },
        {
            field: "BaseAmount", title: $scope.Labels.InvHomeGrdBaseAmt, width: "6%", filterable: false, format: "{0:n2}", attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }
        },
        { field: "CurrencyCd", hidden: true, width: "5%", title: $scope.Labels.InvHomeGrdCurr, filterable: false, minScreenWidth: mobileWidth },
        { field: "MStatus", title: $scope.Labels.InvHomeGrdStatus, width: '5%', filterable: false, attributes: { "class": "nowrap" } },
        { field: "Auditor", title: $scope.Labels.InvHomeGrdAuditor, width: '6%', filterable: false, attributes: { "class": "hasTooltip nowrap" } },
        { field: "TotalReviewedLineItems", title: "Codes #", width: '5%', filterable: false, attributes: { "class": "nowrap" } },
        { field: "TotalAppealedLineItems", title: $scope.Labels.TotalAppealedLineItems, width: '5%', filterable: false, attributes: { "class": "nowrap" } }
    ];

    $scope.columnsForData = [
        {
            field: "Division",
            title: "Division",
            minScreenWidth: mobileWidth
        },
        {
            field: "InvoiceDate",
            title: "Date",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: mobileWidth
        }, {
            field: "ReceiptDate",
            title: "Received",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "AppealDate",
            title: "Appeal Date",
            minScreenWidth: mobileWidth
        }, {
            field: "FinalizeDate",
            title: "Finalized Date",
            minScreenWidth: mobileWidth
        }, {
            field: "MatterName",
            title: "Matter Name",
            minScreenWidth: mobileWidth
        }, {
            field: "MatterID",
            title: "Matter Id",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "InvoiceID",
            title: "Invoice Id",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "ClaimNo",
            title: "Claim #",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: mobileWidth
        }, {
            field: "AdjFullName",
            title: "Claim Rep",
            minScreenWidth: mobileWidth
        }, {
            field: "FirmInvoiceNo",
            title: "Firm #",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: tabletWidth
        }, {
            field: "Firm",
            title: "Firm",
            minScreenWidth: tabletWidth
        }, {
            field: "NoDays",
            title: "# Days",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: tabletWidth
        }, {
            field: "TotLineItems",
            title: "Total Line Items",
            minScreenWidth: tabletWidth
        },
        {
            field: "LineBussCode",
            title: "Line of Business",
            minScreenWidth: tabletWidth
        },
        {
            field: "CASE_TYPE_DESC",
            title: "case type",
            minScreenWidth: tabletWidth
        },
        {
            field: "BaseAmount",
            title: "Base Amount",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: tabletWidth
        }, {
            field: "CurrencyCd",
            title: "Currency"
        }, {
            field: "MStatus",
            title: "Matter Status"
        }, {
            field: "LockedBy",
            title: "Locked By"
        }, {
            field: "LFResponseInd",
            title: "LFResponseInd"
        }
    ];


    function fnRadioBtn(selectValue) {

        $("#txtDataitem").attr("disabled", false);
        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);

        switch (selectValue) {

            case "MatterID":
                {
                    //rdExact
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                    break;

                }
            case "InvoiceID":
                {
                    //rdExact
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                    break;

                }
            case "MatterName":
                {
                    //contains
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;

                }
            case "AdjFullName":
                {
                    //contains
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;

                }
            case "FirmInvoiceNo":
                {
                    //begin
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;

                }
            case "Firm":
                {
                    //
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;

                }
            case "ClaimNumber":
                {
                    //
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;

                }
            case "CheckedOutName":
                {
                    //
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;

                }
        }
    }

    $scope.InvoiceGridOptions.dataItems = [
        {
            field: "InvoiceID",
            title: "Invoice Id",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "MatterID",
            title: "Matter Id",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "ClaimNumber",
            title: "Claim Number",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            }

        }, {
            field: "MatterName",
            title: "Matter Name",
            minScreenWidth: mobileWidth
        }, {
            field: "FirmInvoiceNo",
            title: "Firm Invoice Number",
            attributes: {
                "class": "textalignright"
            },
            headerAttributes: {
                "class": "textalignright"
            },

            minScreenWidth: mobileWidth
        }, {
            field: "CheckedOutName",
            title: "Locked By",
            minScreenWidth: tabletWidth
        }, {
            field: "AdjFullName",
            title: "Claim Rep",
            minScreenWidth: tabletWidth
        }, {
            field: "Firm",
            title: "Firm",
            minScreenWidth: tabletWidth
        }

    ];

    $("#listDataitem").kendoComboBox({
        dataSource: { data: $scope.InvoiceGridOptions.dataItems, sort: { field: 'title', dir: 'asc' } },
        dataTextField: "title",
        dataValueField: "field",
        loadOnDemandSettings: {
            enabled: true
        }, autoBind: false,
        virtualization: true,
        change: function () {
            fnRadioBtn(String($("#listDataitem").data("kendoComboBox").value()));
        }
    });

    $scope.SetFilterCateria = function () {
        var addition = phaseCode;
        var cookiesselectValues = localStorageService.get("cookieslistDisplay" + addition);
        var selectValues = $("#listDisplay").data("kendoMultiSelect").value();
        if (selectValues.length == 0 && cookiesselectValues != null) {
            $("#listDisplay").getKendoMultiSelect().value(localStorageService.get("cookieslistDisplay" + addition));
        }
        if (cookiesselectValues != null) {
            fHideDiv();
            fDisplayDiv(String(cookiesselectValues));
        }
        else {
            fShowDiv();
        }
    }
    var addition = phaseCode;
    $("#listDisplay").kendoMultiSelect({
        dataSource: $scope.columnsForData,
        dataTextField: "title",
        dataValueField: "field",
        loadOnDemandSettings: {
            enabled: true
        }, autoBind: false,
        virtualization: true,
        autoClose: false,
        change: function () {
            selectValues = $("#listDisplay").data("kendoMultiSelect").value();
            localStorageService.add("cookieslistDisplay" + addition, selectValues);
            if (selectValues.length != 0) {
                fHideDiv();
                fDisplayDiv(String(selectValues));
            }
            else {
                fShowDiv();
            }
        }
    });


    $scope.sortCriteria = function () {
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesHome/InvoiceSort.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.InvHomeSortTitle, _url, $(window).width() - 850 + "px", $(window).height() - 111 + "px", null, $scope.onInvoiceSortClose);
    }
    $scope.onInvoiceSortClose = function () {
        if (localStorageService.get("newSort") !== null && localStorageService.get("newSort") === "TRUE") {
            $scope.InvoiceGridOptions.dataSource.sort([]);
            localStorageService.remove("newSort");
        }

        if (JSON.parse(localStorageService.get("invoiceSortList")) != "") {
            $scope.SortList = JSON.parse(localStorageService.get("invoiceSortList"));
        }
        if (localStorageService.get("sortingOrderArr") != null)
            sortingOrderArr = localStorageService.get("sortingOrderArr");

        if (localStorageService.get("invoiceSortListForTextArea") != null)
            $("#txtSortitem")[0].value = localStorageService.get("invoiceSortListForTextArea");
        var invoiceSortXml = localStorageService.get("invoiceSortXml");
        if (invoiceSortXml != null)
            $scope.searchSelectedValues.sortOrder = invoiceSortXml;
        if (phaseCode == "IRE" || phaseCode == "RCO") {
            $scope.searchSelectedValues.sortOrder = $scope.searchSelectedValues.sortOrder.replace("receipt_date", "receipt_dt");
            $scope.searchSelectedValues.sortOrder = $scope.searchSelectedValues.sortOrder.replace("invoice_date", "invoice_dt");
        }
        $scope.invoiceFiltersSave();

        if ($scope.gridData.sort == undefined || $scope.gridData.sort.length == 0 || ($scope.RecScreen == 'LocateInvoice' && $scope.gridData.sort.length == 0)) {

            $scope.InvoiceGridOptions.dataSource.group({ field: 'FirmGroupIndex' });
        }

    }

    $scope.invoiceFiltersSave = function () {
        $.ajax({
            url: insertInvoiceSortCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phase: phaseCode,
                xmlSort: $scope.searchSelectedValues.sortOrder
            },
            async: true,
        });

    }

    $scope.clearSortFilter = function () {
        $("#txtSortitem")[0].value = "";
        localStorageService.add("invoiceSortXml", "");
        localStorageService.add("invoiceSortList", "");
        localStorageService.add("invoiceSortListForTextArea", "");
        $scope.searchSelectedValues.sortOrder = "";
        sortingOrderArr = [];
        $scope.SortList = "";
        $scope.onInvoiceSortClose();
        $scope.InvoiceGridOptions.dataSource.sort([]);

    }

    $scope.GetGridColumnName = function (field) {
        switch (field) {
            case "firm_invoice_no":
                return 'FirmInvoiceNo';
            case "Division":
                return 'Division';
            case "invoice_id":
                return 'InvoiceID';
            case "invoice_date":
                return 'InvoiceDate';
            case "Firm":
                return 'Firm';
            case "total_line_items":
                return 'TotLineItems';
            case "matter":
                return 'MatterName';
            case "adjuster_full_name":
                return 'AdjFullName';
            case "receipt_date":
                return 'ReceiptDate';
            case "appeal_dt":
                return 'Appeal Date';
            case "fin_dt":
                return 'Finalize Date';
            case "base_amount":
                return 'BaseAmount';
            case "line_of_business_cd":
                return 'LineBussCode';
            case "CASE_TYPE_DESC":
                return 'CASE_TYPE_DESC';
            case "matter_id":
                return 'MatterID';
            case "claim_number":
                return 'ClaimNo';
            case "no_days":
                return 'NoDays';
            case "currency_cd":
                return 'CurrencyCd';
            case "MStatus":
                return 'MStatus';
            case "CheckedOutName":
                return 'CheckedOutName';
            case "LFRespondInd":
                return 'LFRespondInd';
            case "Assigned_Auditor":
                return 'Auditor';
            case 'Total_Reviewed_LineItems':
                return 'TotalReviewedLineItems';
            case 'Total_Appealed_LineItems':
                return 'TotalAppealedLineItems';
            default:
                return field;
        }
    };

    $scope.InvoiceGridOptions.columnReorder = function (e) {
        commonLssService.GetColumnToExistingCriteria(e, phaseCode);
    };
    $scope.InvoiceGridOptions.columnHide = function (e) {
        colObj = e;
    };
    $scope.InvoiceGridOptions.columnShow = function (e) {
        colObj = e;
    };

    $scope.InvoiceFilterSelectedValues = function () {
        $.ajax({
            url: getInvoiceSortCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phase: $scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined ? 'RCO' : phaseCode
            },
            cache: false,
            async: true,
            success: function (result) {
                if ($scope.setColumns) {
                    commonLssService.SetColumnOrderFromExistsCriteria('theInvoiceGrid', phaseCode)
                }
                var data = result.SelectedSortOrder;
                sortingOrderArr = data;

                var sequence = 0;
                var jsonString = '';
                var textAreaString = '';
                var dateRange;
                var xmlString = '<sort-order>';
                for (var i = 0; i < data.length; i++) {
                    if (data[i].SortOrder !== null) {
                        sequence++;
                        if (data[i].InvoiceKey !== 'adjuster_full_name') {
                            jsonString += '{ field:"' + $scope.GetGridColumnName(data[i].InvoiceKey) + '", dir:"' + data[i].SortOrder + '"},';
                            textAreaString += data[i].InvoiceText + ": " + data[i].SortOrder + ","; //"[Invoice ID:asc,Matter ID:dsc]";
                            xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceKey + '">' + data[i].InvoiceText + '</field>';
                        }
                    }
                }

                if (data.length == 0) {
                    jsonString = '{ field:"ReceiptDate", dir:"ASC"},{ field:"Firm", dir:"ASC"},{ field:"MatterID", dir:"ASC"},{ field:"InvoiceID", dir:"ASC"}';
                    textAreaString = "Received: ASC,Firm: ASC,Matter ID: ASC,Invoice ID: ASC";
                    sortingOrderArr = [{ Sequence: 1, SortOrder: "ASC", InvoiceKey: "receipt_date", InvoiceText: "Received" },
                    { Sequence: 2, SortOrder: "ASC", InvoiceKey: "Firm", InvoiceText: "Firm" },
                    { Sequence: 3, SortOrder: "ASC", InvoiceKey: "matter_id", InvoiceText: "Matter ID" }];
                    if (phaseCode == "RCO" || phaseCode == "IRE" || phaseCode == "APL") {
                        sortingOrderArr[0].InvoiceKey = "receipt_dt";
                        xmlString = xmlString + '<field seq="1" order="ASC" id="receipt_dt">Received</field><field seq="2" order="ASC" id="Firm">Firm</field><field seq="3" order="ASC" id="matter_id">Matter ID</field><field seq="4" order="ASC" id="invoice_id">Invoice ID</field>';
                    }
                    else {
                        xmlString = xmlString + '<field seq="1" order="ASC" id="receipt_date">Received</field><field seq="2" order="ASC" id="Firm">Firm</field><field seq="3" order="ASC" id="matter_id">Matter ID</field><field seq="4" order="ASC" id="invoice_id">Invoice ID</field>';

                    }
                }

                xmlString = xmlString + '</sort-order>';
                $scope.searchSelectedValues.divisions = parseJSONVal(result.divisions);
                var divmultiselect = $("#divisionitems").data("kendoMultiSelect");
                divmultiselect.value($scope.searchSelectedValues.divisions);
                $scope.searchSelectedValues.listFirms = parseJSONVal(result.firms);

                if (!jQuery.isEmptyObject($scope.searchSelectedValues.listFirms)) {
                    var test = "";
                    for (var i in $scope.searchSelectedValues.listFirms) {
                        test = $scope.searchSelectedValues.listFirms[i];
                        checkedIds[test] = true;
                    }

                    var ds = $("#firmsgrid").data("kendoGrid").dataSource;
                    var filter = { logic: "or", filters: [] };
                    for (var i in $scope.searchSelectedValues.listFirms) {
                        filter.filters.push({ field: "FirmId", operator: "eq", value: $scope.searchSelectedValues.listFirms[i] });
                    }
                    ds.filter(filter);
                }

                $scope.searchSelectedValues.divisionOffices = parseJSONVal(result.divisionOffices);
                var DivisionOfficemultiselect = $("#DivisionOfficeitems").data("kendoMultiSelect");
                DivisionOfficemultiselect.value($scope.searchSelectedValues.divisionOffices);

                $scope.searchSelectedValues.divisionOfficeStates = parseJSONVal(result.divOffiiceStates);
                var DivisionOfficeStatesmultiselect = $("#DivisionOfficeStatesitems").data("kendoMultiSelect");
                DivisionOfficeStatesmultiselect.value($scope.searchSelectedValues.divisionOfficeStates);

                $scope.searchSelectedValues.firmOfficeStates = parseJSONVal(result.firmOfficeStates);
                var FirmOfficeStatesmultiselect = $("#FirmOfficeStatesitems").data("kendoMultiSelect");
                FirmOfficeStatesmultiselect.value($scope.searchSelectedValues.firmOfficeStates);

                if (result.useOR == "Y") $("#chkUseOR").prop("checked", true);
                $scope.searchSelectedValues.sortOrder = xmlString;
                dateRange = result.SortDate;
                if (dateRange.length != 0) {
                    if (dateRange[0].DateKey == 'receipt_dt') {
                        kendo.toString(dateRange[0].FromDate, "MM/dd/yyyy");
                        $('#receiptFrom')[0].value = kendo.toString(dateRange[0].FromDate, "MM/dd/yyyy");
                        $('#receiptTo')[0].value = kendo.toString(dateRange[0].ToDate, "MM/dd/yyyy");
                    }
                    if (dateRange[1].DateKey == 'invoice_dt') {
                        $('#invoiceFrom')[0].value = kendo.toString(dateRange[1].FromDate, "MM/dd/yyyy");
                        $('#invoiceTo')[0].value = kendo.toString(dateRange[1].ToDate, "MM/dd/yyyy");
                    }
                }
                dataValues = result.DataFieldValues;
                var ddvalue = dataValues.dataField;
                var comboSelect = $('#listDataitem').data("kendoComboBox");
                comboSelect.value(ddvalue);
                $scope.filterType = dataValues.Comparison;
                if (dataValues.dataValue !== null) {
                    $("#txtDataitem")[0].value = dataValues.dataValue.replace("''", "'");
                }
                localStorageService.add("invoiceSortList", JSON.stringify(jsonString));
                localStorageService.add("invoiceSortListForTextArea", textAreaString);
                localStorageService.add("invoiceSortXml", xmlString);
                if (!isLocateInvoiceClicked)
                    $scope.onInvoiceSortClose();
            }
        });
    }
    $scope.setColumns = true;
    $scope.InvoiceFilterSelectedValues();

    function parseJSONVal(objList) {
        if (objList !== null) {
            var jsonStr = JSON.stringify(objList).replace(/\"/g, "");
            return JSON.parse(jsonStr);
        }
        else {
            return [];
        }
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

    function fDisplayDiv(selectValues) {
        var avalue = selectValues.split(",");
        var strValue = "";
        for (var i = 0; i < avalue.length; i++) {
            switch (avalue[i]) {
                case "Division":
                    {
                        $('div[custtag="divDivisionName"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "FirmInvoiceNo":
                    {
                        $('div[custtag="divInvoiceNo"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "MatterID":
                    {
                        $('div[custtag="divMatterID"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "InvoiceID":
                    {
                        $('div[custtag="divInvoiceID"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "MatterName":
                    {
                        $('div[custtag="divMatterName"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "AdjFullName":
                    {
                        $('div[custtag="divAdjFullName"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "ClaimNo":
                    {
                        $('div[custtag="divClaimNo"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "InvoiceDate":
                    {
                        $('div[custtag="divInvoiceDate"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "ReceiptDate":
                    {
                        $('div[custtag="divRecDate"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "Firm":
                    {
                        $('div[custtag="divFirm"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "NoDays":
                    {
                        $('div[custtag="divDays"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "BaseAmount":
                    {
                        $('div[custtag="divBaseAmount"]').each(function (index) {
                            $(this).show();
                        });
                        break;

                    }
                case "CurrencyCd":
                    {
                        $('div[custtag="divCurrency"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "LineBussCode":
                    {
                        $('div[custtag="divLineBussCode"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                //case "CASE_TYPE_DESC":
                //    {
                //        $('div[custtag="divLineBussCode"]').each(function (index) {
                //            $(this).show();
                //        });
                //        break;
                //    }
                case "TotLineItems":
                    {
                        $('div[custtag="divTotalLineItems"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "MStatus":
                    {
                        $('div[custtag="divMatterStatus"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "LockedBy":
                    {
                        $('div[custtag="divCheckedOutName"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
                case "LFRespondInd":
                    {
                        $('div[custtag="divLFRespondInd"]').each(function (index) {
                            $(this).show();
                        });
                        break;
                    }
            }
        }

    }

    function fHideDiv() {
        $('div[custtag]').each(function (index) {
            $(this).hide();
        });

    }

    function fShowDiv() {
        $('div[custtag]').each(function (index) {
            $(this).show();
        });
    }

    function fFormFieldExp(selectedValues) {
        var strValue = "";
        if (selectedValues.length > 0) {
            $.grep(selectedValues, function (groupItem) {
                if (strValue !== "") {
                    strValue += ",";
                }
                strValue += "{ field:\"" + groupItem + "\"}";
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
                    strValue += "{ field:\"" + fValue + "\"}";
                }
            });
        });
        strValue = "[" + strValue + "]";
        return strValue;
    }

    function fFormExpSort(selectedValues) {
        var strValue = "";
        $.each(selectedValues, function (key, value) {
            $.each(value, function (field, fValue) {
                if (field == "field") {
                    if (strValue !== "") {
                        strValue += ",";
                    }
                    strValue += "{ field:\"" + fValue + "\", dir:\"" + $scope.sortDirection + "\"}";
                }
            });
        });
        strValue = "[" + strValue + "]";
        return strValue;
    }

    $scope.getCurrentPanelId = function (id, title) {
        if (id != "Return")
            $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
        $scope.currentPanelId = id;
        $scope.currentPanelTitle = title
    }

    $scope.fnCompInvoice = function () {

        if (String(selectInvoice) == '') {
            showLssNotification('', "Please select invoice to complete finalize.", 'warning');
        }
        else {
            bootbox.dialog({
                message: " Are you sure you want to complete the invoice?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            FinInvoiceComplete();

                        }
                    },
                    NO: {
                        label: CommonLabels.No,
                    }
                }
            });

        }
    }

    $scope.CheckPromptPaydiscountAndShowRecapLetter = function (SelectedInvoiceId) {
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
            $.ajax({
                url: GetDoNotShowMessageAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    Phase: "recap"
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
                localStorageService.add("inv_PromptPayPhase", "recap");
                var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/InvoiceDiscountPrompt.html?popup=true";
                commonLssService.showInModalWindow($("#dialogDiscount"), $scope.dialogDiscount, "Question", _url, $(window).width() - 550 + "px", $(window).height() - 500 + "px", null, $scope.UpdateInvoiceDiscountPCT);
            }
            else
                $scope.UpdateInvoiceDiscountPCT();
        }
        else
            $scope.ShowRecap(SelectedInvoiceId);
    }

    $scope.UpdateInvoiceDiscountPCT = function () {
        var InvoiceId = 0;
        if (selectInvoice.length == 0)
            InvoiceId = $scope.selectedRow.InvoiceID;
        else
            InvoiceId = selectInvoice[0];


        $.ajax({
            url: UpdateInvoiceDiscountPCTAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: InvoiceId,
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
        localStorageService.add("ApplyDiscountAndShowMessage", null);
        localStorageService.add("inv_PromptPayPhase", null);
        $scope.ShowRecap(InvoiceId);
    }

    $scope.ShowRecapInfoPopup = function (InvoiceId) {
        var SelectedInvoiceId;
        if (InvoiceId !== '')
            SelectedInvoiceId = InvoiceId;
        else
            SelectedInvoiceId = selectInvoice[0];

        $scope.CheckPromptPaydiscountAndShowRecapLetter(SelectedInvoiceId);
    }

    $scope.ShowRecap = function (SelectedInvoiceId) {
        if (SelectedInvoiceId !== '') {
            $scope.completeAction = 'viewRecap';

            switch ($scope.ApprovalProcessInd) {
                case 1:
                    InsufficientApprovalAuthorityCheck(SelectedInvoiceId);
                    break;
                case 2:
                case 3:
                    CheckInvoiceApproval(SelectedInvoiceId, "RECAP");
                    break;
                default:
                    ShowRecapReport(SelectedInvoiceId);
                    break;
            }


        }
    }

    $scope.CheckLockAndShowRecapInfoPopup = function (InvoiceId) {
        var phaseCode = localStorageService.get("invPhaseCode");
        var result = new Object();
        result = scope.checkLockedInvoices(InvoiceId);
        if (result.process) {
            if (!result.bFlag) {
                scope.ShowRecapInfoPopup(InvoiceId);
            }
            else {
                showLssNotification(scope.Labels.LegalSolutionsSuite, result.showMsg, 'danger');
            }

        }
    }

    $scope.checkLockedInvoices = function (item1) {
        var phaseCode = localStorageService.get("invPhaseCode");
        var bFlag = false;
        var showMsg = "";
        var retVal = new Object();
        if (InvoicesMulti.length == 0 && item1.Locked != '1') {
            selectInvoice.push(item1.InvoiceID);
            selectLIInvoice.push(item1.InvoiceID);
            InvoicesMulti.push({
                Invoiceid: item1.InvoiceID, Locked: item1.Locked, CheckedOutName: item1.CheckedOutName, MatterID: item1.MatterID, MatterName: item1.MatterName, ClaimNo: item1.ClaimNo, firmID: item1.FirmID, firmName: item1.Firm, ClaimRep: item1.AdjFullName, Division: item1.Division, FirmInvoiceNo: item1.FirmInvoiceNo, Amount: item1.Amount
            });
        }
        for (var i = 0; i <= InvoicesMulti.length - 1; i++) {
            var item = InvoicesMulti[i];
            var entityGrid = $("#theInvoiceGrid").data("kendoGrid");
            var data = entityGrid.dataSource.data();
            var checkedBoxesData;
            if ($scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined) {
                checkedBoxesData = $filter('filter')(data, {
                    'InvoiceID': item.Invoiceid
                });
                checkedBoxesData = checkedBoxesData[0];
            }
            if (item.Locked != '1') {
                $.ajax({
                    url: isInvoiceLockedAPI,
                    type: 'POST',
                    contentType: "application/json",
                    async: false,
                    data: JSON.stringify({
                        envId: localStorageService.get("userProfileData").EnvId,
                        invoiceId: item.Invoiceid,
                        empid: localStorageService.get("userProfileData").EmployeeId,
                        Component: phaseCode
                    }),
                    dataType: "json",
                    success: function (result) {
                        if (result.split("~")[0] == "yes") {
                            bFlag = true;
                            showMsg += "\u2022" + result.split("~")[1] + "<br/>";
                        }
                        else {
                            $.ajax({
                                url: isPhaseResolutionAPI,
                                async: false,
                                data: {
                                    envId: localStorageService.get("userProfileData").EnvId,
                                    invoiceId: item.Invoiceid,
                                    phaseCode: $scope.RecScreen == 'LocateInvoice' && $scope.RecScreen !== undefined ? checkedBoxesData.PhaseCd : phaseCode
                                },
                                dataType: "json",
                                success: function (result) {
                                    if (result == false) {
                                        bFlag = true;
                                        showMsg += "\u2022" + "Invoice " + item.Invoiceid + " is no longer available in this phase." + "<br/>";
                                    }
                                },
                                error: function (result) {
                                }
                            });
                        }
                    },
                    error: function (result) {

                    }
                });
            }
            else {
                bFlag = true;
                showMsg += "\u2022" + 'Invoice ' + item.Invoiceid + ' has been checked out by:' + item.CheckedOutName + "<br/>";
            }
        }
        retVal.bFlag = bFlag;
        retVal.showMsg = showMsg;
        retVal.process = InvoicesMulti.length == 0 ? false : true;
        return retVal;
    }
    function ShowRecapReport(SelectedInvoiceId, IsReadOnly) {
        let grid = $("#theInvoiceGrid").data("kendoGrid");
        let currentPage = grid.dataSource.page();
        localStorageService.add("InvoicePhaseHomeGridPage", currentPage);

        if (typeof IsReadOnly == undefined) {
            IsReadOnly = false;
        }
        var params = {
            "param1": 0, "param2": $scope.PopupIndicator, "param3": "0", "InvoiceId": SelectedInvoiceId, "ReportType": "FIN", "NotesRequired": " ", "passMode": IsReadOnly
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesHome/InvoiceLetterForCompletion.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.ModalHDRInvoiceRecap, _url, $(window).width() - 600 + "px", $(window).height() - 75 + "px", null, $scope.callclose);
    }
    $scope.callclose = function () {
        if (localStorageService.get('EmailStatus') == null) {
            if ($scope.searchSelectedValues.groupBy.length != 0) {
                $scope.InvoiceGridOptions.dataSource.group(eval(fFormFieldExp($scope.searchSelectedValues.groupBy)));
            }
            else {
                $scope.InvoiceGridOptions.dataSource.page($scope.InvoiceGridOptions.dataSource.page());
            }
        }
        if (localStorageService.get('EmailStatus') == "Sent") {
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
            $route.reload();
        } else if (localStorageService.get('EmailStatus') == "Rerun") {
            setTimeout(function () {
                CheckInvoiceApproval(selectInvoice[0], 'Recap');
            });
        }
    }
    $scope.navigateToContentTemplate = function () {
        if ($scope.currentPanelId == "Return") {
            localStorageService.add("MReturn", "Return");
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            $route.reload();
        }
        else {
            localStorageService.add("NotesType", $scope.currentPanelId);
            return 'Views/Invoice/InvoicePhasesHome/' + $scope.currentPanelId + '.htm';
        }
    }

    $scope.SearchDirectory = function (company, catCode) {
        var params = { "IsAuditorAssign": "True" };
        commonLssService.setPopupParameters(params);
        $scope.directoryCompany = company;
        $scope.directoryCategoryCode = catCode;
        var _url = returnAppUrl(true) + "/Views/Common/SearchDirectory/SearchDirectoryTemplate.htm?POPUP=true";
        commonLssService.showInModalWindow($("#dialogDirectory"), $scope.dialogDirectory, $scope.Labels.DirectorySearch, _url, "90%", "90%", null, null);
        $scope.dialogDirectory.bind("activate", $scope.OpenDirectorySearch);
        $scope.dialogDirectory.bind("deactivate", $scope.CloseDirectorySearch);
    }

    $scope.CloseDirectorySearch = function () {
        $scope.dialogDirectory.unbind("activate");
        $scope.dialogDirectory.unbind("deactivate");
        searchDirScope.CloseAddDirectoty();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        $scope.dialogDirectory.close();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        $scope.dialogDirectory.close();
        UpdateInvoiceAuditors(employeeObj);
    });

    function UpdateInvoiceAuditors(employeeObj) {
        if ($scope.SelectAllStatus === "SELECTALL")
            selectInvoice = unassignedArray;
        else {
            selectInvoice = [];
            angular.forEach(InvoicesAsgnInd, function (item, val) {
                if (item.AssgnInd == 'N')
                    selectInvoice.push(item.Invoiceid);
            })
        }

        $.ajax({
            url: AssignInvoiceAuditorsAPI,
            data: {
                envId: Env,
                invoicelist: selectInvoice.toString(),
                employeeId: employeeObj.employeeId
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.SelectAllStatus = "NONE";
                selectedOrders = [];
                selectInvoice = [];
                unassignedArray = [];
                assignedArray = [];
                selectLIInvoice = [];
                InvoicesMulti = [];
                InvoicesAsgnInd = [];
                RefreshInvoiceGrid();
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
    }

    $scope.UnassignAuditor = function () {
        if ($scope.SelectAllStatus === "SELECTALL") selectInvoice = assignedArray;

        bootbox.dialog({
            message: "Are you sure you want to unassign the selected invoices ?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: CommonLabels.Yes,
                    callback: function () {
                        $.ajax({
                            url: UnAssignInvoiceAuditorsAPI,
                            data: {
                                envId: Env,
                                invoicelist: selectInvoice.toString(),
                                employeeId: EmployeeId
                            },
                            dataType: "json",
                            async: true,
                            cache: false,
                            success: function (result) {
                                $scope.SelectAllStatus = "NONE";
                                selectedOrders = [];
                                selectInvoice = [];
                                unassignedArray = [];
                                assignedArray = [];
                                selectLIInvoice = [];
                                InvoicesMulti = [];
                                InvoicesAsgnInd = [];
                                RefreshInvoiceGrid();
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

    $scope.ReleaseInvoice = function () {
         $.ajax({
            url: releaseLockAPI,
            type: 'POST',
            contentType: "application/json",
            data: JSON.stringify({
                envId: Env,
                selectedInvoice: selectInvoice.toString()
            }),
            dataType: "json",
            success: function (result) {
                selectLIInvoice = [];
                $scope.SelectAllStatus = "NONE";
                $scope.disableAnalyse = true;
                $('#analyseInv').css('opacity', '.5');
                selectedOrders = [];
                selectInvoice = [];
                unassignedArray = [];
                assignedArray = [];
                InvoicesMulti = [];
                InvoicesAsgnInd = [];
                RefreshInvoiceGrid();
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
    }

    $scope.SelectDeselectAllInvoices = function () {
        selectInvoice = [];
        selectLIInvoice = [];
        InvoicesMulti = [];
        if ($scope.SelectAllStatus === "NONE") {
            $scope.SelectAllStatus = "SELECTALL";
            var grid = $("#theInvoiceGrid").data("kendoGrid");
            grid.tbody.children('tr').addClass("rowselected");
            rowselectevent(grid);
            $scope.SelectAllToggleText = $scope.Labels.spnDeselectAll;
            $("#selectAllInvoices").css("background-color", "grey");

            $('#analyseInv').css('opacity', '1');
            $('#releaseInvoice').css('opacity', '1');
            $scope.disableAnalyse = false;
            $scope.DisableReleasebtn = false;

            if (unassignedArray.length === 0) {
                $scope.DisableAsssignbtn = true;
                $('#assignAuditor').css('opacity', '.5');
            }
            else {
                $scope.DisableAsssignbtn = false;
                $('#assignAuditor').css('opacity', '1');
            }

            if (assignedArray.length === 0) {
                $scope.DisableUnAsssignbtn = true;
                $('#unassignAuditor').css('opacity', '.5');
            }
            else {
                $scope.DisableUnAsssignbtn = false;
                $('#unassignAuditor').css('opacity', '1');
            }
        }
        else if ($scope.SelectAllStatus === "SELECTALL") {
            $scope.SelectAllStatus = "NONE";
            var grid = $("#theInvoiceGrid").data("kendoGrid");
            grid.tbody.children('tr').removeClass("rowselected");
            rowselectevent(grid);
            $scope.SelectAllToggleText = $scope.Labels.spnSelectAll;
            $("#selectAllInvoices").css("background-color", "transparent");

            $('#analyseInv').css('opacity', '.5');
            $('#assignAuditor').css('opacity', '.5');
            $('#unassignAuditor').css('opacity', '.5');
            $('#releaseInvoice').css('opacity', '.5');
            $scope.disableAnalyse = true;
            $scope.DisableAsssignbtn = true;
            $scope.DisableUnAsssignbtn = true;
            $scope.DisableReleasebtn = true;
            unassignedArray = [];
            assignedArray = [];
        }
    }

    $scope.CancelRCOInvoice = function () {
        if (selectInvoice.length == 0) return;
        bootbox.dialog({
            message: "Are you sure you want to cancel this Reconsideration Invoice?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: CommonLabels.Yes,
                    callback: function () {
                        $.ajax({
                            url: cancelReconsiderAPI,
                            type: 'POST',
                            contentType: "application/json",
                            data: JSON.stringify({
                                envId: Env,
                                invoiceid: selectInvoice[0],
                                employeeId: EmployeeId,
                                CurrentMilestone: $scope.selectedRow.MileStone
                            }),
                            dataType: "json",
                            async: true,
                            cache: false,
                            success: function (result) {
                                RefreshInvoiceGrid();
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

    function FinInvoiceComplete() {

        $http({
            method: 'GET',
            cache: false,
            url: CheckInActiveFirm,
            params: {
                iEnvID: Env,
                sInvoiceIDs: selectInvoice.join()
            }
        }).
            success(function (Data) {

                result = Data;
                if (result != true) {

                    $scope.completeAction = 'completeWithoutRecap';

                    executionCycle = 0;
                    for (var i = 0; i < selectInvoice.length; i++) {
                        executionCycle++;
                        InvoiceId = selectInvoice[i];

                        switch ($scope.ApprovalProcessInd) {
                            case 1:
                                InsufficientApprovalAuthorityCheck(selectInvoice[i]);
                                break;
                            case 2:
                            case 3:
                                CheckInvoiceApproval(selectInvoice[i], "RECAP");
                                break;
                            default:
                                CompleteInvoiceWithRecap(selectInvoice[i], false);
                                break;
                        }
                    }
                }
                else {
                    bootbox.dialog({
                        message: $scope.Labels.LawFirmInactiveMsg,
                        title: $scope.Labels.LawFirmInactiveTitle,
                        buttons: {
                            OK: {
                                callback: function () {
                                }
                            }
                        }
                    });
                    kendo.ui.progress($(document.body), false);

                }


            }).error(function (data) {
                console.log(data.responseText);

            });
    }

    $.ajax({
        url: GetApprovalProcessIndAPI,
        data: {
            envId: Env,
        },
        dataType: "json",
        async: true,
        success: function (result) {
            $scope.ApprovalProcessInd = result;
        },
        error: function (result) {
            console.log(result.responseText);
        }
    });

    $scope.fnCompInvoiceWithRecap = function () {
        if (String(selectInvoice) != "[]")
            selectedInvoiceString = selectInvoice.join();

        if (selectedInvoiceString != "") {
            bootbox.dialog({
                message: $scope.Labels.FinalizationConfirmation,
                title: $scope.Labels.LawFirmInactiveTitle,
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            FinInvoiceCompleteWithRecap();
                        }
                    },
                    NO: {
                        label: CommonLabels.No,
                    }
                }
            });
        }
    };

    function CompleteInvoiceWithRecap(InvoiceId, sendMail) {

        var arr = [];

        if (sendMail == true)
            arr = selectedInvoiceString.split(',');
        else
            arr = selectInvoice;
        var finalmsgDXError = "";

        var d = new Date();
        var DxError = false;

        var gridNew = $('#theInvoiceGrid').data('kendoGrid');
        var matterID;
        angular.forEach(gridNew.dataSource._data, function (item, val) {
            if (item.InvoiceID.toString() == InvoiceId)
                matterID = item.MatterID;
        })

        $.ajax({
            url: sendEmailAndCompleteInvoiceFinAPI,
            data: {
                invoiceId: InvoiceId,
                employeeId: EmployeeId,
                path: invoiceReportEmailUrl,
                fromEmail: localStorageService.get("userProfileData").UserEmail,
                fromUser: localStorageService.get("userProfileData").FirstName + ' ' + localStorageService.get("userProfileData").LastName,
                dateCreated: d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate(),
                matterId: matterID,
                sendMail: sendMail
            },
            dataType: "json",
            async: false,
            success: function (result) {

                var aReturn = result;
                if (aReturn.indexOf("#") != -1) {
                    DxError = true;
                    var len = aReturn.length;
                    var count = 0;
                    var i;
                    for (i = 0; i < len; i++) {
                        if (aReturn.substr(i, 1) == '#') {
                            count++;
                        }
                    }
                    var tasbErrors = new Array();
                    tasbErrors = aReturn.split('#');
                    var msgDXError = "Invoice Information could not be transferred.";
                    for (i = 1; i <= count; i++) {
                        msgDXError = msgDXError + "<br/><br/>" + "\u2022" + "  " + tasbErrors[i];
                    }
                    msgDXError = msgDXError + "<br/>" + "\u2022" + "  Invoice is not approved";

                    if (finalmsgDXError != "")
                        finalmsgDXError = finalmsgDXError + "<br/><br/>" + msgDXError;
                    else
                        finalmsgDXError = msgDXError;

                    if (finalmsgDXError != "") {
                        bootbox.dialog({
                            message: finalmsgDXError,
                            title: "Warning",
                            buttons: {
                                Yes: {
                                    label: "Continue",
                                    callback: function () {
                                        var dialogWindow = window.parent.$('#dialog').data("kendoWindow");
                                        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
                                            dialogWindow.close();
                                        kendo.ui.progress($(document.body), false);
                                        RefreshInvoiceGrid();
                                    }
                                }
                            }
                        });
                    }
                }
                else {
                    if (executionCycle == arr.length) {
                        kendo.ui.progress($(document.body), false);
                        RefreshInvoiceGrid();
                    }
                }
            },
            error: function (response) {

                kendo.ui.progress($(document.body), false);
                RefreshInvoiceGrid();
            }
        });
    }

    function FinInvoiceCompleteWithRecap() {
        kendo.ui.progress($(document.body), true);
        var InvoiceArray = selectedInvoiceString.split(',')
        var IsSuccess = false;
        var InvoiceId;
        var i = 0;
        $http({
            method: 'GET',
            cache: false,
            url: CheckInActiveFirm,
            params: {
                iEnvID: Env,
                sInvoiceIDs: selectedInvoiceString
            }

        }).
            success(function (Data) {
                result = Data;
                if (result != true) {
                    executionCycle = 0;
                    for (var i = 0; i < InvoiceArray.length; i++) {
                        executionCycle++;
                        InvoiceId = InvoiceArray[i];
                        $scope.completeAction = 'completeWithRecap';

                        switch ($scope.ApprovalProcessInd) {
                            case 1:
                                InsufficientApprovalAuthorityCheck(InvoiceId);
                                break;
                            case 2:
                            case 3:
                                CheckInvoiceApproval(InvoiceId, "RECAP");
                                break;
                            default:
                                $scope.lastInvoice = (i == (InvoiceArray.length - 1));
                                CompleteInvoiceWithRecap(InvoiceId, true);
                                break;
                        }
                    }

                } else {
                    bootbox.dialog({
                        message: $scope.Labels.LawFirmInactiveMsg,
                        title: $scope.Labels.LawFirmInactiveTitle,
                        buttons: {
                            OK: {
                                callback: function () {
                                }
                            }
                        }
                    });
                    kendo.ui.progress($(document.body), false);

                }



            }).error(function (data) {
                kendo.ui.progress($(document.body), false);

            });

    }

    function InsufficientApprovalAuthorityCheck(InvoiceId) {
        var IsApprovedAuthority;
        var emailInd;
        var ReturnValue = true;
        $.ajax({
            url: GetApprovalAmountInfoAPI,
            data: {
                envId: Env,
                empId: EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsApprovedAuthority = result.split("~")[0];
                emailInd = result.split("~")[1];
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });

        switch (IsApprovedAuthority) {

            case "0":
                if (emailInd == "Y") {

                    $.ajax({
                        url: GetClaimSupManagerEmailAddAPI,
                        data: {
                            envId: Env,
                            matterId: localStorageService.get("SelectedMatterId")
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            localStorageService.add("ApprovarToAddress", result);
                        },
                        error: function (result) {
                            console.log(result.responseText);
                        }
                    });
                    var params;
                    if (InvoicesMulti.length == 0) {
                        params = { "InvoiceID": $scope.selectedRow.InvoiceID, "ClaimNo": $scope.selectedRow.ClaimNo, 'MatterName': $scope.selectedRow.MatterName };
                        InvoicesMulti.push({ Invoiceid: $scope.selectedRow.InvoiceID, Locked: $scope.selectedRow.Locked, CheckedOutName: $scope.selectedRow.CheckedOutName, MatterID: $scope.selectedRow.MatterID, MatterName: $scope.selectedRow.MatterName, ClaimNo: $scope.selectedRow.ClaimNo, firmID: $scope.selectedRow.FirmID, firmName: $scope.selectedRow.Firm, ClaimRep: $scope.selectedRow.AdjFullName, Division: $scope.selectedRow.Division, FirmInvoiceNo: $scope.selectedRow.FirmInvoiceNo, Amount: $scope.selectedRow.Amount });
                        localStorageService.add("selectedinvoiceswithMatter", InvoicesMulti);
                        sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify(InvoicesMulti));
                    }
                    else
                        params = { "InvoiceID": InvoicesMulti[0].Invoiceid, "ClaimNo": InvoicesMulti[0].ClaimNo, 'MatterName': InvoicesMulti[0].MatterName };

                    commonLssService.setPopupParameters(params);
                    var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/CompleteApproval.html?POPUP=true";
                    commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.ApprovalRequestPopUpHeader, _url, $(window).width() - 620 + "px", $(window).height() - 125 + "px", null, $scope.onapprovalClose);
                }
                else
                    bootbox.dialog({
                        closeButton: false,
                        message: $scope.Labels.InsufficientApproveMsg + InvoiceId,
                        title: $scope.Labels.LegalSolutionSuite,
                        buttons: {
                            Ok: {
                                label: "Ok",
                                callback: function () {

                                }
                            }
                        }
                    });
                break;

            case "1":
                ReturnValue = false;
                switch ($scope.completeAction) {
                    case 'completeWithoutRecap':
                        CompleteInvoiceWithRecap(InvoiceId, false);
                        break;
                    case 'completeWithRecap':
                        $scope.lastInvoice = true;
                        CompleteInvoiceWithRecap(InvoiceId, true);
                        break;
                    case 'viewRecap':
                        ShowRecapReport(InvoiceId);
                        break;
                }
                break;

            case "2":
                bootbox.dialog({
                    closeButton: false,
                    message: $scope.Labels.SendSufficientAuthorityMsg + InvoiceId,
                    title: $scope.Labels.LegalSolutionSuite,
                    buttons: {
                        Ok: {
                            label: "Ok",
                            callback: function () {

                            }
                        }

                    }
                });
                break;
        }
    }
    $scope.onapprovalClose = function () {
        $.ajax({
            url: IsParentCompanyPharmacistAPI,
            data: {
                envId: Env,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result == "true") {
                    bootbox.dialog({
                        message: $scope.Labels.lblVPIcon,
                        title: $scope.Labels.LegalSolutionSuite,
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    ShowRecapReport(selectInvoice[0], true);
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                }
                            }
                        }
                    });
                }
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });

    }
    function ApproveAssginedInvoice(InvoiceId) {
        $.ajax({
            url: ApproveAssignedInvoiceAPI,
            data: {
                EnvId: Env,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
    }

    function CheckInvoiceApproval(InvoiceId, ReportType) {
        var RetApproval;

        $.ajax({
            url: CheckApprovalProcessForInvoiceAPI,
            data: {
                EnvId: Env,
                empId: EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                RetApproval = result;
            }

        });

        if (RetApproval.ApprovalStatus === "AUTOAPPROVED") {
            switch ($scope.completeAction) {
                case 'completeWithoutRecap':
                    CompleteInvoiceWithRecap(InvoiceId, false);
                    break;
                case 'completeWithRecap':
                    $scope.lastInvoice = true;
                    CompleteInvoiceWithRecap(InvoiceId, true);
                    break;
                case 'viewRecap':
                    ShowRecapReport(InvoiceId);
                    break;
            }
        }
        else {
            if (RetApproval.VisibleApproval == true) {
                bootbox.dialog({
                    closeButton: false,
                    message: RetApproval.ApprovalMessage,
                    title: RetApproval.TitleMessage,
                    buttons: {
                        Approve: {
                            label: "Approve",
                            disable: "true",
                            callback: function () {
                                ApproveAssginedInvoice(InvoiceId);
                                CheckInvoiceApproval(InvoiceId, ReportType);
                            }
                        },
                        Rerun: {
                            label: "Rerun",
                            callback: function () {
                                CheckInvoiceApproval(InvoiceId, ReportType);
                            }
                        },
                        Ok: {
                            label: "Ok",
                            callback: function () {

                            }
                        }

                    }
                });
            }
            else {
                if ($scope.completeAction == 'viewRecap') {
                    localStorageService.add("approvalStatus", RetApproval);
                    $.ajax({
                        url: getApprovalMaintProcessIndAPI,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            $scope.ApprovalProcessInd = result;

                            switch ($scope.ApprovalProcessInd) {
                                case 2:
                                    $scope.procedeOn = false;
                                    bootbox.dialog({
                                        closeButton: false,
                                        message: RetApproval.ApprovalMessage,
                                        title: RetApproval.TitleMessage,
                                        buttons: {
                                            Rerun: {
                                                label: "Rerun",
                                                callback: function () {
                                                    CheckInvoiceApproval(InvoiceId, ReportType);
                                                }
                                            },
                                            Ok: {
                                                label: "Ok",
                                                callback: function () {

                                                }
                                            }
                                        }
                                    });
                                    break;
                                case 1:
                                case 3:
                                    localStorageService.add("approvalStatus", RetApproval);
                                    ShowRecapReport(InvoiceId);
                                    break;
                            }
                        }
                    });
                } else {
                    $scope.procedeOn = false;
                    bootbox.dialog({
                        closeButton: false,
                        message: RetApproval.ApprovalMessage,
                        title: RetApproval.TitleMessage,
                        buttons: {
                            Rerun: {
                                label: "Rerun",
                                callback: function () {
                                    CheckInvoiceApproval(InvoiceId, ReportType);
                                }
                            },
                            Ok: {
                                label: "Ok",
                                callback: function () {

                                }
                            }
                        }
                    });
                }
            }
        }
    }

    function RefreshInvoiceGrid() {
        $scope.showGrid = true;
        $scope.showMessage = false;

        if ($scope.searchSelectedValues.groupBy.length != 0) {
            $scope.InvoiceGridOptions.dataSource.group(eval(fFormFieldExp($scope.searchSelectedValues.groupBy)));
        }
        else {
            $scope.InvoiceGridOptions.dataSource.page($scope.InvoiceGridOptions.dataSource.page());
        }
        $scope.DisableAsssignbtn = true;
        $scope.DisableUnAsssignbtn = true;
        $scope.DisableReleasebtn = true;
        $scope.DisableCancelRCObtn = true;
        $scope.disableReconsider = true;
        $('#cancelInv').css('opacity', '.5');
        $('#assignAuditor').css('opacity', '.5');
        $('#unassignAuditor').css('opacity', '.5');
        $('#releaseInvoice').css('opacity', '.5');
        selectInvoice = [];
        InvoicesAsgnInd = [];
        InvoicesMulti = [];
        if ($scope.RecScreen == 'LocateInvoice') {
            $scope.showCancel = false;
            $('#reconsiderInv').css('opacity', '.5');
        }

    }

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


    function NavigateLIPanel() {
        var element = scope.selectedRow;
        var Lockedlist = $.grep(InvoicesMulti, function (value) {
            return value.Locked == "1";
        });

        if (Lockedlist.length > 0) {
            showLssNotification('', 'Invoice :' + Lockedlist[0].Invoiceid + ' has been checked out by :' + Lockedlist[0].CheckedOutName, 'error');

            return;
        }
        localStorageService.add("cDirty", 'false');
        let grid = $("#theInvoiceGrid").data("kendoGrid");
        let currentPage = grid.dataSource.page();
        localStorageService.add("InvoicePhaseHomeGridPage", currentPage);
        var selectedLIInvoiceStr;
        if (String(selectLIInvoice) != "[]")
            selectedLIInvoiceStr = selectLIInvoice.join();
        localStorageService.add("selectedinvoices", selectedLIInvoiceStr);
        localStorageService.add("selectedinvoiceswithMatter", InvoicesMulti);
        sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify(InvoicesMulti));
        localStorageService.add("NavigateToLI", "Yes");
        window.location.href = returnFullUrl("/Invoice/InvoicePhasesLineItems/");

    }


    $scope.showReviewLI = function () {
        $scope.checkInvoiceLocked();
    }

    $scope.showAnalysisLI = function () {
        kendo.ui.progress($(document.body), true);
        if ($scope.SelectAllStatus === "SELECTALL")
            selectAll();

        setTimeout(function () {
            $scope.checkInvoiceLocked();
        }, 5000);
    }

    $scope.showResolveLI = function () {
        $scope.checkInvoiceLocked();
    }
    $scope.checkInvoiceLocked = function () {
        var element = scope.selectedRow;
        var result = new Object();
        result = scope.checkLockedInvoices(element.InvoiceID);
        if (result.process) {
            if (!result.bFlag) {
                switch (phaseCode) {
                    case "RVW":
                    case "ANA":
                        NavigateLIPanel();
                    case "RES":
                    case "IRE":
                        NavigatePanel();
                }

            }
            else {
                showLssNotification(scope.Labels.LegalSolutionsSuite, result.showMsg, 'danger');
            }
        }
    }
    $scope.showReconsiderLI = function () {
        $scope.checkInvoiceLocked();
    }

    $scope.receiptFromOptions = {
        change: function () {
            $scope.fromDateChange('receipt');
        }
    };

    $scope.receiptToOptions = {
        change: function () {
            $scope.toDateChange('receipt');
        }
    };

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


    $scope.ShowMatterInfoPopup = function (matterId, $event) {
        $event.preventDefault();
        var params = {
            "matterId": matterId, "firmId": 0, 'PopupIndicator': $scope.PopupIndicator
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterInformationPage.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }

    $(document).ready(function () {

    });

    function confirmLeavePageInv(e, param, target) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            bootbox.dialog({
                message: "Are you sure you want to leave this page?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            if (target == '/Invoice/InvoicePhasesHome/') {
                                var currentPageTemplate = $route.current.templateUrl;
                                $templateCache.remove(currentPageTemplate);
                                $route.reload();
                            }
                            else {
                                window.location = returnFullUrl(target);
                            }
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
    }

    function GetInvoiceFilterDateRanges() {
        $.ajax({
            url: getInvoiceFilterDateRangesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                Phase: "HOM"
            },
            dataType: "json",
            async: true,
            success: function (result) {
                $scope.MinRecDate = result.MinRecDate;
                $scope.MaxRecDate = result.MaxRecDate;
                $scope.MinFinDate = result.MinFinDate;
                $scope.MaxFinDate = result.MaxFinDate;
                $scope.MinInvDate = result.MinInvDate;
                $scope.MaxInvDate = result.MaxInvDate;

            }
        });
    }

    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        var grid = $("#theInvoiceGrid").data("kendoGrid");
        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    }
}]);

var selectInvoice = [];
var selectLIInvoice = [];
var InvoicesAsgnInd = [];
var selectedrowIndexes = [];
var selectedInvoiceString;
InvoicesMulti = [];
var scope;

function dblClick(element, item1) {
    if ($(element).find('th.k-header').length == 0) {
        var scope = angular.element($('div[ng-controller="InvoicePhasesHomeCtrl"]')).scope();
        var phaseCode = localStorageService.get("invPhaseCode");
        var result = new Object();
        result = scope.checkLockedInvoices(item1);

        if (result.process) {
            if (!result.bFlag) {
                if (phaseCode == "FIN") {

                    var gridrows = scope.theInvoiceGrid.table[0].rows;
                    $.each(gridrows, function (index, itemval) {
                        $(itemval).removeClass("rowselected");
                    });
                    InvoicesMulti = [];
                    selectLIInvoice = [];
                    selectInvoice = [];
                    scope.selectedRow = item1;
                    scope.ShowRecapInfoPopup(item1.InvoiceID);
                }
                else {
                    scope.selectedRow = item1;
                    NavigatePanel();
                }
            }
            else {
                showLssNotification(scope.Labels.LegalSolutionsSuite, result.showMsg, 'danger');
            }
        }
    }
}



function NavigatePanel() {
    var element = scope.selectedRow;

    if (element.Locked == '1')
        return;

    if (element.ClaimStatus == 'E')
        return;
    if (scope.RecScreen == 'LocateInvoice') {

        getValidInvoiceforRCO();

    }
    else {


        if (selectLIInvoice.length == 0 && InvoicesMulti.length == 0) {
            selectLIInvoice.push(element.InvoiceID);
            InvoicesMulti.push({
                Invoiceid: element.InvoiceID, Locked: element.Locked, CheckedOutName: element.CheckedOutName, MatterID: element.MatterID, MatterName: element.MatterName, ClaimNo: element.ClaimNo, firmID: element.FirmID, firmName: element.Firm, ClaimRep: element.AdjFullName, Division: element.Division, FirmInvoiceNo: element.FirmInvoiceNo, Amount: element.Amount
            });

        }
        var i = 0; var strFirmIDs = '';
        for (i = 0; i < InvoicesMulti.length; i++) {
            strFirmIDs += InvoicesMulti[i].firmID + ',';
        }
        strFirmIDs = strFirmIDs.slice(0, -1);
        var params = {
            "firmIDs": strFirmIDs
        };
        sessionStorage.setItem("invoiceFirmIds", JSON.stringify(params));

        localStorageService.add("cDirty", 'false');
        var selectedLIInvoiceStr;
        if (String(selectLIInvoice) != "[]")
            selectedLIInvoiceStr = selectLIInvoice.join();
        localStorageService.add("selectedinvoices", selectedLIInvoiceStr);
        localStorageService.add("selectedinvoiceswithMatter", InvoicesMulti);
        sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify(InvoicesMulti));
        localStorageService.add("NavigateToLI", "Yes");
        let grid = $("#theInvoiceGrid").data("kendoGrid");
        let currentPage = grid.dataSource.page();
        localStorageService.add("InvoicePhaseHomeGridPage", currentPage);
        window.location.href = returnFullUrl("/Invoice/InvoicePhasesLineItems/");

    }
}

function getValidInvoiceforRCO() {
    var element = scope.selectedRow;
    $.ajax({
        url: getValidInvoiceforAppeal,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            invoiceId: element.InvoiceID,
        },
        async: false,
        success: function (result) {
            if (result === false) {
                updateRCOInvoicePhase();
            }
            else {

                showLssNotification('Info', "Invoice ('" + element.InvoiceID + "') cannot be reconsidered.Note that the Total Original Amount and Total Final Amount of the invoice are same.", 'error');
            }
        },
        error: function (result) {
            console.log(result.responseText);
        }
    });
}


function updateRCOInvoicePhase() {
    var element = scope.selectedRow;
    if (element.MileStone == "RCO") {
        bootbox.dialog({
            message: "The following Invoice ('" + element.InvoiceID + "') has already been through the Reconsideration process.Are you sure you want to process another Reconsideration?",
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        updateRCOInvoicePhaseGo(element);
                    }
                },
                No: {
                    label: "No",
                    callback: function () {
                    }
                }
            }
        });
    }
    else {
        updateRCOInvoicePhaseGo(element);
    }
}

function updateRCOInvoicePhaseGo(element) {
    $.ajax({
        url: updateInvoiceMilestoneApiIRE,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            invoiceId: element.InvoiceID,
            currentMilestone: "IRE",
            empId: localStorageService.get("userProfileData").EmployeeId,
            lockedId: 0,
            assignedEmpId: 0
        },
        async: false,
        success: function (result) {
            $.ajax({
                url: UpdatereconsiderAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    InvoiceID: element.InvoiceID,
                    EmpId: localStorageService.get("userProfileData").EmployeeId,
                },
                dataType: "json",
                cache: false,
                success: function (result) {
                    localStorageService.add("milestone", "IRE");
                    for (var i = InvoicesMulti.length - 1; i >= 0; i--) {
                        if (InvoicesMulti[i].Invoiceid === element.InvoiceID) {
                            InvoicesMulti.splice(i, 1);
                        }
                    }
                    InvoicesMulti.push({
                        Invoiceid: element.InvoiceID, Locked: element.Locked, CheckedOutName: element.CheckedOutName, MatterID: element.MatterID, MatterName: element.MatterName, ClaimNo: element.ClaimNo, firmID: element.FirmID, firmName: element.Firm, ClaimRep: element.AdjFullName, Division: element.Division, FirmInvoiceNo: element.FirmInvoiceNo, Amount: element.Amount
                    });
                    localStorageService.add("selectedinvoices", element.InvoiceID);
                    localStorageService.add("selectedinvoiceswithMatter", InvoicesMulti);
                    sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify(InvoicesMulti));
                    window.location.href = returnFullUrl("Invoice/InvoicePhasesLineItems/");
                },
                error: function (result) {
                    console.log(result.responseText);

                }
            });
        },
        error: function (result) {
            console.log(result.responseText);
        }
    });
}
// Start: Get Indicator to disable or enable for Invoice Release
var releaseInvoiceInd = false;
function getInvoiceReleaseInd() {

    var phaseCode = localStorageService.get("invPhaseCode");
    var paramArray = location.hash.substr(1).split("?");
    if (paramArray.length > 1) {
        var phaseFromURL = paramArray[1].split("&")[2].split("=")[1];
    }

    if (phaseFromURL) {
        phaseCode = phaseFromURL;
    }

    $.ajax({
        url: getMaintenanceProcessOptsAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            userGrpId: localStorageService.get("userProfileData").UserGroupId,
            sPageLoc: "../_LaHtml/invoicePhaseTransponder2.htm?component=" + phaseCode,
        },
        async: true,
        success: function (result) {
            var i = 0;
            result = JSON.parse(angular.toJson(result.Table));
            for (i = 0; i < result.length; i++) {
                if (result[i].function_key.toUpperCase() == "IREL") {
                    releaseInvoiceInd = true;
                    break;
                }
            }
        },
        error: function (result) {
            console.log(result.responseText);
        }
    });
};

getInvoiceReleaseInd();

// End: Get Indicator to disable or enable for Invoice Release

function selectAll() {
    scope = angular.element($('div[ng-controller="InvoicePhasesHomeCtrl"]')).scope();
    var grid = $("#theInvoiceGrid").data("kendoGrid");
    var items = grid.items();
    items.each(function (idx, row) {
        var item = grid.dataItem(row);
        selectInvoice.push(item.InvoiceID);
        selectLIInvoice.push(item.InvoiceID);
        InvoicesMulti.push({
            Invoiceid: item.InvoiceID, Locked: item.Locked, CheckedOutName: item.CheckedOutName, MatterID: item.MatterID, MatterName: item.MatterName, ClaimNo: item.ClaimNo, firmID: item.FirmID, firmName: item.Firm, ClaimRep: item.AdjFullName, Division: item.Division, FirmInvoiceNo: item.FirmInvoiceNo, Amount: item.Amount
        });
        scope.selectedRow = item;
    });
}

function rowClick(element, item) {
    if ($(element).find('th.k-header').length == 0) {
        var phaseCode = localStorageService.get("invPhaseCode");
        if (item.Locked == '1' && !releaseInvoiceInd && item.AssignInd !== 'Y') {
            $(element).removeClass("k-state-selected");
        }
        else {
            scope = angular.element($('div[ng-controller="InvoicePhasesHomeCtrl"]')).scope();
            scope.SelectAllStatus = "NONE";
            var gridrows = scope.theInvoiceGrid.table[0].rows;
            $(element).removeClass("k-state-selected");
            scope.selectedRow = item;
            if ($(element).hasClass("rowselected")) {
                $(element).removeClass("rowselected");
                for (var i = selectInvoice.length - 1; i >= 0; i--) {
                    if (selectInvoice[i] === item.InvoiceID) {
                        selectInvoice.splice(i, 1);
                    }
                }
                for (var i = selectLIInvoice.length - 1; i >= 0; i--) {
                    if (selectLIInvoice[i] === item.InvoiceID) {
                        selectLIInvoice.splice(i, 1);
                        InvoicesMulti.splice(i, 1);

                    }
                }
                InvoicesAsgnInd = $.grep(InvoicesAsgnInd, function (value) {
                    return value.Invoiceid !== item.InvoiceID;
                });
                for (var i = selectedrowIndexes.length - 1; i >= 0; i--) {
                    if (selectedrowIndexes[i] === element.rowIndex) {
                        selectedrowIndexes.splice(i, 1);
                    }
                }

            }
            else {
                localStorageService.add("SelectedMatterId", item.MatterID);
                localStorageService.add("milestone", item.MileStone);
                if (phaseCode === "IRE" || phaseCode === "RES") {
                    if (item.Locked != '1' || releaseInvoiceInd || item.AssignInd == 'Y') {
                        $(element).addClass("rowselected");
                        if (item.Locked == 'Y' || item.ClaimStatus == 'E')
                            selectInvoice.push(item.InvoiceID);
                        else {

                            InvoicesMulti = [];
                            selectLIInvoice = [];
                            selectInvoice = [];
                            selectedrowIndexes = [];
                            InvoicesAsgnInd = [];
                            selectedrowIndexes.push(element.rowIndex);
                            selectInvoice.push(item.InvoiceID);
                            selectLIInvoice.push(item.InvoiceID);
                            InvoicesMulti.push({
                                Invoiceid: item.InvoiceID, Locked: item.Locked, CheckedOutName: item.CheckedOutName, MatterID: item.MatterID, MatterName: item.MatterName, ClaimNo: item.ClaimNo, firmID: item.FirmID, firmName: item.Firm, ClaimRep: item.AdjFullName, Division: item.Division, FirmInvoiceNo: item.FirmInvoiceNo, Amount: item.Amount
                            });
                        }
                        scope.selectedCurrency = item.InvoiceID;

                        $.each(gridrows, function (index, itemval) {
                            if (itemval.id != item.InvoiceID) {
                                $(itemval).removeClass("rowselected");

                            }
                        });

                        $(element).addClass("rowselected");
                    }
                }
                else {
                    if (item.Locked != '1' || releaseInvoiceInd || item.AssignInd == 'Y') {
                        $(element).addClass("rowselected");
                        selectedrowIndexes.push(element.rowIndex);
                        if (item.Locked == 'Y' || item.ClaimStatus == 'E')
                            selectInvoice.push(item.InvoiceID);
                        else {
                            selectInvoice.push(item.InvoiceID);
                            selectLIInvoice.push(item.InvoiceID);
                            InvoicesMulti.push({
                                Invoiceid: item.InvoiceID, Locked: item.Locked, CheckedOutName: item.CheckedOutName, MatterID: item.MatterID, MatterName: item.MatterName, ClaimNo: item.ClaimNo, firmID: item.FirmID, firmName: item.Firm, ClaimRep: item.AdjFullName, Division: item.Division, FirmInvoiceNo: item.FirmInvoiceNo, Amount: item.Amount
                            });
                        }
                    }
                }

                InvoicesAsgnInd.push({
                    Invoiceid: item.InvoiceID, AssgnInd: item.AssignInd
                });
                scope.selectedCurrency = item.CurrencyCd;
            }

            if (selectedrowIndexes.length > 0) {
                localStorageService.add("InvoiceHomepageRowIndex", selectedrowIndexes[0]);
            }

            localStorageService.add("selectedinvoiceswithMatter", InvoicesMulti);
            sessionStorage.setItem("selectedinvoiceswithMatterExp", JSON.stringify(InvoicesMulti));
            
            if (selectInvoice.length === 0) {
                scope.selectedCurrency = "";
                scope.disableReset = true;
                scope.disableReview = true;
                scope.disableResolve = true;
                scope.DisableAsssignbtn = true;
                scope.DisableUnAsssignbtn = true;
                scope.DisableReleasebtn = true;
                scope.DisableCancelRCObtn = true;
                scope.disableReconsider = true;
                scope.disableEditRecap = true;
                scope.disableViewRecap = true;
                scope.disableWithoutRecap = true;
                scope.disableAnalyse = true;
                $('#analyseInv').css('opacity', '.5');
                $('#assignAuditor').css('opacity', '.5');
                $('#unassignAuditor').css('opacity', '.5');
                $('#releaseInvoice').css('opacity', '.5');
                $('#resetPrev').css('opacity', '.5');
                $('#reviewInv').css('opacity', '.5');
                $('#resolveLineItems').css('opacity', '.5');
                $('#viewRecap').css('opacity', '.5');
                $('#editRecap').css('opacity', '.5');
                $('#cancelInv').css('opacity', '.5');
                $('#withoutRecap').css('opacity', '.5');
                $('#reconsiderInv').css('opacity', '.5');

            }
            else {
                scope.disableReset = false;
                scope.disableReview = false;
                scope.disableResolve = false;
                scope.DisableAsssignbtn = false;
                scope.DisableUnAsssignbtn = false;
                $('#reconsiderInv').css('opacity', '1');
                if (item.AssignInd === "Y" && item.Locked === "1") {
                    scope.DisableReleasebtn = true;
                    $('#releaseInvoice').css('opacity', '.5');

                }
                else {
                    scope.DisableReleasebtn = false;
                    $('#releaseInvoice').css('opacity', '1');
                }
                scope.DisableCancelRCObtn = false;
                scope.disableReconsider = false;
                scope.disableEditRecap = false;
                scope.disableViewRecap = false;
                scope.disableWithoutRecap = false;
                scope.disableAnalyse = false;
                $('#analyseInv').css('opacity', '1');
                $('#assignAuditor').css('opacity', '1');
                $('#resetPrev').css('opacity', '1');
                $('#reviewInv').css('opacity', '1');
                $('#resolveLineItems').css('opacity', '1');
                $('#viewRecap').css('opacity', '1');
                $('#editRecap').css('opacity', '1');
                $('#cancelInv').css('opacity', '1');
                $('#withoutRecap').css('opacity', '1');
                if ((item.NoDays < item.FirmReplyDays && item.LFRespondInd == "N") && (phaseCode == 'RES')) {
                    scope.DisableAsssignbtn = true;
                    scope.DisableUnAsssignbtn = true;
                    $('#assignAuditor').css('opacity', '.5');
                    $('#unassignAuditor').css('opacity', '.5');
                }
                else {
                    scope.DisableAsssignbtn = false;
                    scope.DisableUnAsssignbtn = false;
                    $('#assignAuditor').css('opacity', '1');
                    $('#unassignAuditor').css('opacity', '1');
                }
            }
            
            if (selectLIInvoice.length === 0) {
                scope.disableAnalyse = true;
                scope.disableReview = true;
                $('#analyseInv').css('opacity', '.5');
                $('#reviewInv').css('opacity', '.5');
            }
            else {
                scope.disableAnalyse = false;
                scope.disableReview = false;
                $('#analyseInv').css('opacity', '1');
                $('#reviewInv').css('opacity', '1');
            }

            var EnableAssign = $.grep(InvoicesAsgnInd, function (item, index) {
                return (item.AssgnInd.trim().match('N'))
            });

            if (EnableAssign.length === 0) {
                if (item.CheckedOutName === localStorageService.get("userProfileData").FirstName + ' ' + localStorageService.get("userProfileData").LastName) {
                    scope.disableAnalyse = false; $('#analyseInv').css('opacity', '1');
                }
                else {
                    scope.disableAnalyse = true; $('#analyseInv').css('opacity', '.5');
                }
                scope.DisableAsssignbtn = true; $('#assignAuditor').css('opacity', '.5');
                scope.DisableReleasebtn = true; $('#releaseInvoice').css('opacity', '.5');
            }
            else {
                if (phaseCode != 'RES') {
                    scope.DisableAsssignbtn = false;
                }
                    scope.DisableReleasebtn = false;
                    $('#releaseInvoice').css('opacity', '1');
            }


            var EnableUnAssign = $.grep(InvoicesAsgnInd, function (item, index) {
                return (item.AssgnInd.trim().match('Y'))
            });

            if (EnableUnAssign.length === 0) {
                scope.DisableUnAsssignbtn = true; $('#unassignAuditor').css('opacity', '.5');
            }
            else scope.DisableUnAsssignbtn = false;
            scope.$apply();
            return true;
        }
    }
}

