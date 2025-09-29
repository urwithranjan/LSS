var profileData = localStorageService.get("userProfileData");
lssMvcApp.controllerProvider.register("MaintenanceCtrl", ['$scope', '$controller', 'commonLssService', 'lssAPIFactory', function ($scope, $controller, commonLssService, lssAPIFactory) {
    updateTokens();

    //$scope.$on("fieldSettingsLoaded", function (e, labels) {
    commonLssService.setTitle("Maintenance");

    var _envID = profileData.EnvId;
    var _employeeId = profileData.EmployeeId;
    var _companyId = profileData.CompanyId;
    $scope.showInvoiceGrid = false;
    $scope.showMatterGrid = false;
    $scope.showMessage = true;
    $scope.PopupIndicator = "POPUP";
    $scope.matSearchCriteriaId = 0;
    $scope.matSearchValue = '';
    $scope.isNewSearch = false;
    var sInvoiceIds = "";
    var ismInvoiceIds = "";
    var sMattersIds = "";
    $scope.filterForFirms = "";
    $scope.btnDisable = true;
    var checkedIds = {};
    var invoicegridsortColumn;
    var mattergridsortcolumn;
    var matterTransferScope = $scope.$new();
    var matterTransferController = $controller('MatterTransferCtrl', {
        $scope: matterTransferScope
    });

    $scope.dsFirmEmpty = new kendo.data.DataSource({
        data: [],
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

    var matterBulkTransferScope = $scope.$new();
    var matterBulkTransferController = $controller('MatterBulkTransferCtrl', {
        $scope: matterBulkTransferScope
    });

    var invoiceTransferScope = $scope.$new();
    var invoiceTransferController = $controller('InvoiceTransferCtrl', {
        $scope: invoiceTransferScope
    });

    var invoiceUpdateScope = $scope.$new();
    var invoiceUpdateController = $controller('InvoiceUpdateCtrl', {
        $scope: invoiceUpdateScope
    });

    var invoiceFinalizationScope = $scope.$new();
    var invoiceFinalizationController = $controller('InvoiceFinalizationCtrl', {
        $scope: invoiceFinalizationScope
    });

    var invoiceDetailsScope = $scope.$new();
    var invoiceDetailsController = $controller('InvoiceDetailsCtrl', {
        $scope: invoiceDetailsScope
    });
    $scope.rTree;
    $scope.showReleaseInvoice = false;
    $scope.showMatDelete = false;
    $scope.showInvoiceUpdate = false;
    $scope.showInvoiceDelete = false;
    $scope.showInvoiceTransfer = false;
    $scope.showMatterTransfer = false;
    $scope.showMatterClaimRepTransfer = false;
    $scope.showMatterClaimMngrTransfer = false;
    $scope.showMatterClaimSupTransfer = false;
    $scope.showInvoiceCancelRecon = false;
    $scope.showInvoiceCancelFinalized = false;
    $scope.showInvoiceCancelAppeal = false;

    $scope.initRadioButtons = function () {
        $scope.rTree = {
            dataType: '',
            matters: {
                actionType: 'trsf',
                transfer: {
                    actionType: ''
                }
            },
            invoices: {
                actionType: 'cnl',
                cancel: {
                    actionType: ''
                }
            }
        };
    };

    $scope.matterBulkTransferSelected = function () {
        return ($scope.rTree.dataType == 'mat') && ($scope.rTree.matters.actionType == 'trsf') && ($scope.rTree.matters.transfer.actionType != 'div');
    };

    $scope.initRadioButtons();
    //$scope.Labels = GetScreenLocalizationLabels("Maintenance");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("Maintenance");
    var panelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");
    
    $scope.filterTypeChange = function () {
        $scope.searchByComboBox = $('#searchByComboBox').data("kendoComboBox");
        if (($scope.searchByComboBox !== undefined) && ($scope.searchByComboBox !== null)) {
            if ($scope.rTree.dataType == 'mat') {
                $scope.searchByComboBox.setDataSource($scope.SearchCriteriaDataSourceMatter);
            } else {
                $scope.searchByComboBox.setDataSource($scope.SearchCriteriaDataSource);
            }
        }

        $scope.clearFilter();
        $scope.filtersChange();
        $scope.FilterCriteriaSet();
    };

    $scope.FilterCriteriaSet = function () {
        if ($scope.rTree.dataType == 'mat') {
            $scope.FilterFillData($scope.MatterSearchCriteria);
        } else {
            $scope.FilterFillData($scope.InvoiceSearchCriteria);
        }
    };

    $scope.FilterFillData = function (data) {
        if (typeof data !== 'undefined' && data !== null) {
            if (typeof data.DataFieldValues !== 'undefined' && typeof data.DataFieldValues.dataValue !== 'undefined' && data.DataFieldValues.dataValue !== null && data.DataFieldValues.dataField !== null) {
                $("#searchText").val(data.DataFieldValues.dataValue);
                $scope.SearchValue = data.DataFieldValues.dataValue;
                let searchByType = $('#searchByComboBox').data("kendoComboBox");
                searchByType.select(parseInt(data.DataFieldValues.dataField));
                $scope.SearchCriteria = data.DataFieldValues.dataField;
                $scope.CanSelectCriteria = true;
            }

            let divItems = $("#divisionitems").data("kendoMultiSelect");
            if (typeof divItems !== 'undefined') {
                if (typeof data.divisions !== 'undefined' && data.divisions.length > 0) {
                    divItems.value(data.divisions);
                } else {
                    divItems.dataSource.filter({});
                    divItems.value([]);
                }
                let items = divItems.ul.find("li");
                checkInputs(items);
            }

            let divOfficeItems = $("#DivisionOfficeitems").data("kendoMultiSelect");
            if (typeof divOfficeItems !== 'undefined') {
                if (typeof data.divisionOffices !== 'undefined' && data.divisionOffices.length > 0) {
                    divOfficeItems.value(data.divisionOffices);
                } else {
                    divItems.dataSource.filter({});
                    divOfficeItems.value([]);
                }
                let items = divOfficeItems.ul.find("li");
                checkInputs(items);
            }

            if ($scope.rTree.dataType == 'inv' && data.ReceiptDate !== null && data.ReceiptDate.length > 0) {
                var dateFrom = kendo.toString(kendo.parseDate(data.ReceiptDate[0].FromDate), 'MM/dd/yyyy');
                $("#receiptFrom").data("kendoDatePicker").value(dateFrom);
                var dateTo = kendo.toString(kendo.parseDate(data.ReceiptDate[0].ToDate), 'MM/dd/yyyy');
                $("#receiptTo").data("kendoDatePicker").value(dateTo);
            }

            setTimeout(function () {
                let grid = $('#firmsgrid').data('kendoGrid');
                if (!jQuery.isEmptyObject(data.firms)) {
                    let check = "";
                    for (var i in data.firms) {
                        check = data.firms[i];
                        checkedIds[check] = true;
                    }

                    grid.setDataSource($scope.dsFirm);
                    let ds = grid.dataSource;
                    let filter = { logic: "or", filters: [] };
                    for (var i in data.firms) {
                        filter.filters.push({ field: "FirmId", operator: "eq", value: data.firms[i] });
                    }
                    ds.filter(filter);
                }
            });
        }
    };

    $scope.ClearFirmGridSelections = function () {
        let grid = $('#firmsgrid').data('kendoGrid');
        checkedIds = {};
        var gridrows = grid.table[0].rows;
        $.each(gridrows, function (index, item) {
            $(item).removeClass('k-state-selected');
            $(item).find('input').prop("checked", false);
            let element = $(this);
            let input = element.children("input");
            input.prop("checked", false);
        });
    };

    $scope.filtersChange = function () {
        $scope.EnableSearch = ((($scope.rTree.dataType == 'mat') && (($scope.rTree.matters.actionType == 'del') || ($scope.rTree.matters.transfer.actionType != '' && $scope.rTree.matters.transfer.actionType == 'div')))
                || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType != '') && !(($scope.rTree.invoices.actionType == 'cnl') && ($scope.rTree.invoices.cancel.actionType == ''))));

        if ($scope.rTree.matters.transfer.actionType == 'cMan' || $scope.rTree.matters.transfer.actionType == 'cSup' || $scope.rTree.matters.transfer.actionType == 'cRep')
            $scope.MatterTextBoxDisabled = true;
        else
            $scope.MatterTextBoxDisabled = $scope.EnableSearch;
        
        let divItems = $("#divisionitems").data("kendoMultiSelect");
        if (typeof divItems !== 'undefined') {
            divItems.enable($scope.EnableSearch);
        }
        let divOfficeItems = $("#DivisionOfficeitems").data("kendoMultiSelect");
        if (typeof divOfficeItems !== 'undefined') {
            divOfficeItems.enable($scope.EnableSearch);
        }
    }

    $scope.getInvoiceReleaseShowInd = function () {
        $.ajax({
            url: getMaintenanceProcessOptsAPI,
            data: {
                envId: _envID,
                userGrpId: localStorageService.get("userProfileData").UserGroupId,
                sPageLoc: "~/Admin/Maintenance/Maintenance.aspx",
            },
            async: false,
            success: function (result) {
                var i = 0;
                result = JSON.parse(angular.toJson(result.Table));
                for (i = 0; i < result.length; i++) {
                    switch (result[i].function_key.toUpperCase()) {
                        case "IREL":
                            $scope.showReleaseInvoice = true;
                            break;

                        case "MDEL":
                            $scope.showMatDelete = true;
                            break;

                        case "IUPD":
                            $scope.showInvoiceUpdate = true;
                            break;

                        case "IDEL":
                            $scope.showInvoiceDelete = true;
                            break;

                        case "ITRAN":
                            $scope.showInvoiceTransfer = true;
                            break;

                        case "MTRAN":
                            $scope.showMatterTransfer = true;
                            break;

                        case "MBCRT":
                            $scope.showMatterClaimRepTransfer = true;
                            break;

                        case "MBCMT":
                            $scope.showMatterClaimMngrTransfer = true;
                            break;

                        case "MBCST":
                            $scope.showMatterClaimSupTransfer = true;
                            break;

                        case "ICREC":
                            $scope.showInvoiceCancelRecon = true;
                            break;

                        case "IRESFF":
                            $scope.showInvoiceCancelFinalized = true;
                            break;
                        case "CANAP":
                            $scope.showInvoiceCancelAppeal = true;
                    }
                }
            },
            error: function (result) {
            }
        });
    };

    $scope.filterFirms = function () {
        $scope.ClearFirmGridSelections();
        var grid = $('#firmsgrid').data('kendoGrid');
        if ($scope.filterForFirms) {
            grid.setDataSource($scope.dsFirm);
            var ds = grid.dataSource;
            ds.filter([
                {
                    "field": "FirmName",
                    "operator": "startswith",
                    "value": $scope.filterForFirms.toLowerCase()
                }
            ]);
        } else {
            grid.setDataSource($scope.dsFirmEmpty);
            grid.dataSource.read();
        }
    };

    $scope.getInvoiceReleaseShowInd();

    $scope.loadGridData = function () {
        $scope.isNewSearch = true;
        $scope.SelectedInvoiceIdForTransfer = null;
        $scope.SelectedMatterIdForTransfer = null;
        $scope.selectedIds = [];
        $scope.selectedIsmIds = [];
        $scope.selectedMatterIds = [];
        ButtonValidations();
        if ($scope.rTree.dataType == 'mat') {
            $scope.showInvoiceGrid = false;

            if (($scope.rTree.dataType == 'mat') && ($scope.rTree.matters.actionType == 'trsf') && ($scope.rTree.matters.transfer.actionType != 'div')) {

                $("#bulkMatterTransferWindow").html("");
                $scope.bulkMatterTransferWindow.refresh();
                //$scope.bulkMatterTransferWindow.unbind("activate");
                //$scope.bulkMatterTransferWindow.refresh({
                //    url: "Views/Admin/Maintenance/MatterBulkTransfer.htm"
                //});

                switch ($scope.rTree.matters.transfer.actionType) {
                    case 'cRep':
                        $scope.bulkMatterTransferWindow.title("Bulk Claim Representative Transfer");
                        $scope.bulkMatterTransferWindow.open().center();
                        break;
                    case 'cMan':
                        $scope.bulkMatterTransferWindow.title("Bulk Claim Manager Transfer");
                        $scope.bulkMatterTransferWindow.open().center();
                        break;
                    case 'cSup':
                        $scope.bulkMatterTransferWindow.title("Bulk Claim Supervisor Transfer");
                        $scope.bulkMatterTransferWindow.open().center();
                        break;
                }
            } else {
                if (!mValidator.validate())
                    return false;
                else {
                    $scope.showMatterGrid = true;
                    $scope.showMessage = false;

                    var sort = $scope.matterGrid.dataSource.sort();
                    if (sort) {
                        $scope.matterGrid.dataSource.sort(null);
                    }
                    //else {
                        $scope.matterGrid.dataSource.page(1);
                    //}

                    //$scope.matterGrid.dataSource.read();
                    //$scope.matterGrid.dataSource.fetch(function () {
                        if (($scope.rTree.dataType == 'mat') && ($scope.rTree.matters.actionType == 'trsf') && ($scope.rTree.matters.transfer.actionType == 'div')) {
                            $('#matterGrid table').addClass('k-selectable');
                        } else {
                            $('#matterGrid table').removeClass('k-selectable');
                        }
                    //});
                }
            }

            if (($scope.rTree.dataType == 'mat') && ($scope.rTree.matters.actionType == 'trsf') && ($scope.rTree.matters.transfer.actionType == 'div')) {
                $scope.matterGrid.hideColumn(0);
            } else {
                $scope.matterGrid.showColumn(0);
            }

        }
        else if ($scope.rTree.dataType == 'inv') {
            $scope.showMatterGrid = false;

            if (!mValidator.validate())
                return false;
            else {
                $scope.showInvoiceGrid = true;
                $scope.showMessage = false;
                var sort = $scope.mInvoiceGrid.dataSource.sort();
                if (sort) {
                    $scope.mInvoiceGrid.dataSource.sort(null);
                }
                //else {
                    $scope.mInvoiceGrid.dataSource.page(1);
                //}
                //$scope.mInvoiceGrid.dataSource.read();
                //$scope.mInvoiceGrid.dataSource.fetch(function () {
                    if ((($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'trsf')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'upd')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'cnl') && ($scope.rTree.invoices.cancel.actionType == 'fin')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'cnl') && ($scope.rTree.invoices.cancel.actionType == 'rec'))) {
                        $('#mInvoiceGrid table').addClass('k-selectable');
                    } else {
                        $('#mInvoiceGrid table').removeClass('k-selectable');
                    }
                //});

            }
        }
        else {
            $scope.showMessage = true;
        }

        $scope.rTree.invoices.cancel.actionType
        if ((($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'trsf')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'upd')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'cnl') && ($scope.rTree.invoices.cancel.actionType == 'fin')) || (($scope.rTree.dataType == 'inv') && ($scope.rTree.invoices.actionType == 'cnl') && ($scope.rTree.invoices.cancel.actionType == 'rec'))) {
            $scope.mInvoiceGrid.hideColumn(0);
        } else {
            $scope.mInvoiceGrid.showColumn(0);
        }

        var panelbar = $("#panelbar").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));
    };

    GetInvoiceFilterDateRanges();

    var mValidator = $("#mCustomFilters").kendoValidator({
        rules: {
            customRule1: function (input) {
                var isValid = true;
                var searchByType = $('#searchByComboBox').data("kendoComboBox").value();
                var searchText = EscapeSpecialChars($("#searchText").val());
                if (input.is("[name=searchText]")) {
                    if ($scope.rTree.dataType == 'inv') {
                        if (searchByType == "1" || searchByType == "2") {
                            if (typeof searchText == null || searchText == "")
                                isValid = true;
                            else
                                if (isNaN(searchText) && angular.isNumber(+searchText)) isValid = false;
                        }
                    }
                    else if ($scope.rTree.dataType == 'mat') {
                        if (searchByType == "1") {
                            if (typeof searchText == null || searchText == "")
                                isValid = true;
                            else
                                if (isNaN(searchText) && angular.isNumber(+searchText)) isValid = false;
                        }
                    }
                }
                return isValid;
            }
        },
        messages: {
            customRule1: $scope.Labels.customRule1
        }
    }).data("kendoValidator");
    $scope.MatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('MaintenanceMatterGridExport', 'matterGrid'));
    $scope.MatterGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getMaintanceMattersAPI,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
                cache: false
            },
            parameterMap: function (data, type) {
                if (typeof $scope.matterGrid !== 'undefined') {
                    var sort = $scope.matterGrid.dataSource.sort();
                    mattergridsortcolumn = $scope.GetMatterGridSortColumn(sort);                
                    gridFilter = $scope.GetGridFilterData($scope.matterGrid.dataSource.filter())

                    if (type === "read") {
                        if ($scope.isNewSearch) {
                            data.skip = 0;
                            data.page = 1;
                            $scope.isNewSearch = false;
                            gridFilterString = [];
                        }

                        var searchData = $scope.GetSearchData();
                        var iFirstRow = (data.page - 1) * data.pageSize + 1;
                        var iLastRow = (data.page - 1) * data.pageSize + data.pageSize;
                        var iStartRecord = iFirstRow - 1;
                        var iPageSize = data.pageSize;
                        $scope.gridData = JSON.stringify($scope.takeSearchData(mattergridsortcolumn, searchData.divisions, searchData.divOffices, searchData.firms, gridFilter, iStartRecord, iPageSize));
                       
                        return $scope.gridData;
                    }
                }
            }
        },
        requestEnd: function (e) {
            if (typeof e.response != 'undefined') {
                if (e.response.length == 0) {
                    bootbox.dialog({
                        message: "No matching results found",
                        title: "Information",
                        buttons: {
                            Yes: {
                                label: "OK",
                                callback: function () {
                                    $scope.initRadioButtons();
                                }
                            }
                        }
                    });
                }
            }
        },
        serverPaging: true,
        serverFiltering: true,
        pageSize: $scope.MatterGridOptions.pageable.pageSize,
        schema: {
            data: "MaintenanceList",
            model: {
                fields: {
                    Division: { type: "string" },
                    DivisionId: { type: "number" },
                    DivisionOffice: { type: "string" },
                    DivisionOfficeId: { type: "number" },
                    FirmName: { type: "string" },
                    FirmId: { type: "number" },                
                    Matter: { type: "string" },
                    MatterId: { type: "number" },
                    EffectiveDt: { type: "date" },
                    BudgetId: { type: "string" },
                    ClaimNumber: { type: "string" },
                    ClaimRepName: { type: "string" },
                    CheckedOutByName: { type: "string" }
                }
            },
            total: "TotalRows"
        }
    });
    
    $scope.GetSearchData = function () {
        var divlsts = "";
        var divOfflsts = "";
        var frmlsts = "";
        var recFromDate = "";
        var recToDate = "";
        let returnObject = {};
        if ($('#receiptFrom')[0].value != '') {
            recFromDate = kendo.toString($('#receiptFrom')[0].value, "MM/dd/yyyy");
        }
        if ($('#receiptTo')[0].value != '') {
            recToDate = kendo.toString($('#receiptTo')[0].value, "MM/dd/yyyy");
        }

        if (!jQuery.isEmptyObject(checkedIds)) {
            returnObject.listFirms = checkedIds;
        }
        else if (!jQuery.isEmptyObject(returnObject.listFirms)) {
            let test = "";

            for (var i in returnObject.listFirms) {
                test = returnObject.listFirms[i];

                checkedIds[test] = true;
            }
        }
        returnObject.divisions = $("#divisionitems").data("kendoMultiSelect").value();
        returnObject.divisionOffices = $("#DivisionOfficeitems").data("kendoMultiSelect").value();

        if (returnObject.divisions[0] == "") {
            returnObject.divisions.shift();
        }

        if (returnObject.divisionOffices[0] == "") {
            returnObject.divisionOffices.shift();
        }

        if (typeof returnObject !== 'undefined') {
            if (returnObject.divisions.length > 0) {
                divlsts = kendo.stringify(returnObject.divisions).replace("[", "").replace("]", "");
            }
            if (returnObject.divisionOffices.length > 0) {
                divOfflsts = kendo.stringify(returnObject.divisionOffices).replace("[", "").replace("]", "");
            }

            if (!jQuery.isEmptyObject(returnObject.listFirms)) {

                if (jQuery.isEmptyObject(checkedIds)) {
                    if (returnObject.listFirms.length > 0) {
                        frmlsts = kendo.stringify(returnObject.listFirms).replace("[", "").replace("]", "");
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
        return {
            divisions: divlsts,
            divOffices: divOfflsts,
            firms: frmlsts,
            receiptDateFrom: recFromDate,
            receiptDateTo: recToDate,
        };
    };

    $scope.GetGridFilterData = function (data) {
        var gridFilter = '';
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    switch (fValue['operator']) {
                        case 'eq':
                            if (fValue['field'] === 'EffectiveDt' || fValue['field'] === 'InvoiceDt' || fValue['field'] === 'ReceiptDt') {
                                gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' = ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']);
                            }
                            else {
                                if (fValue['field'] == 'BudgetId') {
                                    if (fValue['value'].toUpperCase() == 'Y') {
                                        gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' >' + 0;
                                    }
                                    else if (fValue['value'].toUpperCase() == 'N') {
                                        gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' =' + 0;
                                    }
                                    else {
                                        gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' <' + 0;
                                    }
                                }
                                else {
                                    gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' = \'' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '\'';
                                }
                            }
                            break;
                        case 'neq':
                            if (fValue['field'] === 'EffectiveDt' || fValue['field'] === 'InvoiceDt' || fValue['field'] === 'ReceiptDt') {
                                gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' <> ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']);
                            }
                            else {
                                gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' <> \'' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '\'';
                            }
                            break;
                        case 'startswith':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' LIKE(\'' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '%\')';
                            break;
                        case 'contains':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' LIKE(\'%' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '%\')';
                            break;
                        case 'doesnotcontain':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' NOT LIKE(\'%' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '%\')';
                            break;
                        case 'endswith':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' LIKE(\'%' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '\')';
                            break;
                        case 'gt':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' > ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '';
                            break;
                        case 'gte':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' >= ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '';
                            break;
                        case 'lt':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' < ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '';
                            break;
                        case 'lte':
                            gridFilter += ' AND ' + $scope.GetGridFieldName(fValue['field']) + ' <= ' + $scope.GetGridFieldValue(fValue['field'], fValue['value']) + '';
                            break;
                    }
                });
            }
        }
        return gridFilter;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'Division':
                return 'division';
            case 'DivisionId':
                return 'dId';
            case 'DivisionOffice':
                return 'division_office';
            case 'DivisionOfficeId':
                return 'doId';
            case 'FirmName':
                if ($scope.rTree.dataType == 'mat') return 'firm_name'; else return 'firm';
            case 'FirmId':
                return 'fId';
            case 'FirmOffice':
                return 'firm_office';
            case 'FirmOfficeId':
                return 'foId';
            case 'Matter':
                return 'matter';
            case 'MatterId':
                return 'matter_id';
            case 'ClaimNumber':
                return 'claim_number';
            case 'ClaimRepName':
                return 'claim_rep_name';
            case 'FirmInvoiceNo':
                return 'firm_invoice_no';
            case 'InvoiceId':
                return 'invoice_id';
            case 'InvoiceDt':
                return 'invoice_dt';
            case 'ReceiptDt':
                return 'receipt_dt';
            case 'CheckedOutByName':
                return 'checked_out_by_name';
            case 'CheckedOutByEmployeeUserId':
                return 'checked_out_by_employee_userid';
            case 'CheckedOutByEmployeeId':
                return 'checked_out_by_employee_id';
            case 'CurrentMilestone':
                return 'current_milestone';
            case 'BudgetId':
                return 'budget_id';
            case 'CheckedOutByName':
                return 'checked_out_by_name';
            case 'EffectiveDt':
                return 'effective_dt';
        }
    };

    $scope.GetGridFieldValue = function (field, value) {
        switch (field) {
            case 'EffectiveDt':
            case 'InvoiceDt':
            case 'ReceiptDt':
                return 'CAST(\'' + kendo.toString(kendo.parseDate(value, 'yyyy-MM-dd'), 'MM/dd/yyyy') + '\' AS Date)';
            default:
                return value;
        }
    };

    $scope.selectedMatterIds = [];
    $scope.selectMatterRow = function selectMatterRow(Id) {
        var idx = $scope.selectedMatterIds.indexOf(Id);
        // is currently selected
        if (idx > -1) {
            $scope.selectedMatterIds.splice(idx, 1);
        }
            // is newly selected
        else {
            if (($scope.rTree.matters.actionType == 'del') || ($scope.selectedMatterIds.length == 0)) {
                $scope.selectedMatterIds.push(Id);
            }
        }
        ButtonValidations();
    };

    $scope.MatterGridOptions.autoBind = false;
    $scope.MatterGridOptions.selectable = true;

    $scope.MatterGridOptions.change = function (e) {
        var selectedRows = $scope.matterGrid.select();
        var selectedDataItems = [];
        for (var i = 0; i < selectedRows.length; i++) {
            $scope.SelectedMatterIdForTransfer = this.dataItem(selectedRows[i]).MatterId;
        }
        ButtonValidations();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }
    $scope.GetMatterGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "Division":
                        mattergridsortcolumn = "division" + " " + data[0].dir;
                        break;
                    case "DivisionOffice":
                        mattergridsortcolumn = "division_office" + " " + data[0].dir;
                        break;
                    case "FirmName":
                        mattergridsortcolumn = "firm_name" + " " + data[0].dir;
                        break;           
                    case "EffectiveDt":
                        mattergridsortcolumn = "effective_dt" + " " + data[0].dir;
                        break;
                    case "Matter":
                        mattergridsortcolumn = "matter" + " " + data[0].dir;
                        break;
                    case "MatterId":
                        mattergridsortcolumn = "matter_id" + " " + data[0].dir;
                        break;
                    case "ClaimNumber":
                        mattergridsortcolumn = "claim_number" + " " + data[0].dir;
                        break;
                    case "ClaimRepName":
                        mattergridsortcolumn = "claim_rep_name" + " " + data[0].dir;
                        break;
                    case "BudgetId":
                        mattergridsortcolumn = "budget_id" + " " + data[0].dir;
                        break;
                }
            }
            else {
                mattergridsortcolumn = " ";
            }
        }
        else {
            mattergridsortcolumn = " ";
        }
        return mattergridsortcolumn;
    }

    $scope.MatterGridOptions.columns = [
        { template: "<input type='checkbox' class='checkbox' ng-click=selectMatterRow(#=MatterId#) ng-checked='selectedMatterIds.indexOf(#=MatterId#) > -1'/>", width: 40 },
        {
            field: "Division",
            title: $scope.Labels.Division,
            filterable: false
        }, {
            field: "DivisionOffice",
            title: $scope.Labels.DivisionOffice,
            filterable: false
        }, {
            field: "FirmName",
            title: $scope.Labels.FirmName,
            filterable: false
        }, 
        {
            field: "EffectiveDt",
            title: $scope.Labels.EffectiveDt,
            template: "#= kendo.toString(kendo.parseDate(EffectiveDt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
            width: "6%"
        }, {
            field: "Matter",
            title: $scope.Labels.MatterName
        }, {
            field: "MatterId",
            //filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } },
            //template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterId#, $event)">#=MatterId#</a>',
            title: $scope.Labels.MatterId,
            attributes: { "class": "textalignright" },
            width: "4%"
        }, {
            field: "ClaimNumber",
            title: $scope.Labels.ClaimNumber,
            width: "10%"
        }, {
            field: "ClaimRepName",
            title: $scope.Labels.ClaimRepName
        }, {
            field: "BudgetId",
            title: $scope.Labels.Budget,
            width: "4%"
        }];
    $scope.InvoiceGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('MaintenanceInvoiceGridExport', 'mInvoiceGrid'));
    $scope.InvoiceGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getMaintanceInvoicesAPI,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
                cache: false
            },
            parameterMap: function (data, type) {
                

                if (typeof $scope.mInvoiceGrid !== 'undefined') {
                    var sort = $scope.mInvoiceGrid.dataSource.sort();
                    invoicegridsortColumn = $scope.GetInvoiceGridSortColumn(sort);                    
                    gridFilter = $scope.GetGridFilterData($scope.mInvoiceGrid.dataSource.filter());

                    if (type === "read") {
                        if ($scope.isNewSearch) {
                            data.skip = 0;
                            data.page = 1;
                            $scope.isNewSearch = false;
                           gridFilter = [];
                        }
                        iFirstRow = (data.page - 1) * data.pageSize + 1;
                        iLastRow = (data.page - 1) * data.pageSize + data.pageSize;
                        iStartRecord = iFirstRow - 1;
                        iPageSize = data.pageSize;                       
                        let searchData = $scope.GetSearchData(); 
                        $scope.gridData = $scope.takeSearchData(invoicegridsortColumn, searchData.divisions, searchData.divOffices, gridFilter, iStartRecord, iPageSize, searchData.firms, searchData.receiptDateFrom, searchData.receiptDateTo);
                        return JSON.stringify($scope.gridData);
                    }
                }
            }
        },
        requestEnd: function (e) {
            if (typeof e.response != 'undefined') {
                if (e.response.length == 0) {
                    bootbox.dialog({
                        message: $scope.Labels.NoResult,
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Yes: {
                                label: "OK",
                                callback: function () {
                                    $scope.initRadioButtons();
                                }
                            }
                        }
                    });
                }
            }
        },
        serverPaging: true,
        serverFiltering: true,
        pageSize: $scope.InvoiceGridOptions.pageable.pageSize,
        schema: {
            data: "MaintenanceList",
            model: {
                fields: {
                    Division: { type: "string" },
                    DivisionId: { type: "number" },
                    DivisionOffice: { type: "string" },
                    DivisionOfficeId: { type: "number" },
                    FirmName: { type: "string" },
                    FirmId: { type: "number" },
                    FirmOffice: { type: "string" },
                    FirmOfficeId: { type: "number" },
                    Matter: { type: "string" },
                    MatterId: { type: "number" },
                    ClaimNumber: { type: "string" },
                    ClaimRepName: { type: "string" },
                    FirmInvoiceNo: { type: "string" },
                    InvoiceId: { type: "number" },
                    InvoiceDt: { type: "date" },
                    ReceiptDt: { type: "date" },
                    CheckedOutByName: { type: "string" },
                    CheckedOutByEmployeeUserId: { type: "string" },
                    CheckedOutByEmployeeId: { type: "string" },
                    CurrentMilestone: { type: "string" },
                    IsmInvoiceId: { type: "number" }
                }
            },
            total: "TotalRows"
        }
    });

    $scope.GetInvoiceGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "Division":
                        invoicegridsortColumn = "division" + " " + data[0].dir;
                        break;
                    case "DivisionOffice":
                        invoicegridsortColumn = "division_office" + " " + data[0].dir;
                        break;
                    case "FirmName":
                        invoicegridsortColumn = "firm" + " " + data[0].dir;
                        break;
                    case "FirmOffice":
                        invoicegridsortColumn = "firm_office" + " " + data[0].dir;
                        break;
                    case "InvoiceDt":
                        invoicegridsortColumn = "inv_dt" + " " + data[0].dir;
                        break;
                    case "ReceiptDt":
                        invoicegridsortColumn = "rec_dt" + " " + data[0].dir;
                        break;
                    case "Matter":
                        invoicegridsortColumn = "matter" + " " + data[0].dir;
                        break;
                    case "MatterId":
                        invoicegridsortColumn = "matter_id" + " " + data[0].dir;
                        break;
                    case "InvoiceId":
                        invoicegridsortColumn = "invoice_id" + " " + data[0].dir;
                        break;
                    case "ClaimNumber":
                        invoicegridsortColumn = "claim_number" + " " + data[0].dir;
                        break;
                    case "FirmInvoiceNo":
                        invoicegridsortColumn = "firm_invoice_no" + " " + data[0].dir;
                        break;
                    case "CheckedOutByName":
                        invoicegridsortColumn = "checked_out_by_name" + " " + data[0].dir;
                        break;
                }
            }
            else {
                invoicegridsortColumn = " ";
            }
        }
        else {
            invoicegridsortColumn = " ";
        }
        return invoicegridsortColumn;
    }

    $scope.selectedIds = [];
    $scope.selectedIsmIds = [];
    $scope.InvoiceGridOptions.autoBind = false;
    $scope.InvoiceGridOptions.selectable = true;

    $scope.InvoiceGridOptions.change = function (e) {
        var selectedRows = $scope.mInvoiceGrid.select();
        var selectedDataItems = [];
        for (var i = 0; i < selectedRows.length; i++) {
            $scope.SelectedInvoiceIdForTransfer = this.dataItem(selectedRows[i]).InvoiceId;
            $scope.SelectedInvRow = this.dataItem(selectedRows[i]);
        }
        ButtonValidations();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    $scope.InvoiceGridOptions.columns = [
    { template: '<input type="checkbox"  onclick=\"\selectRow(#=InvoiceId#, #=IsmInvoiceId#);\" ng-checked=\"\selectedIds.indexOf(#=InvoiceId#) > -1\" class="checkbox"></input>', width: 20 },
        {
            field: "Division",
            title: $scope.Labels.Division,
            filterable: false
        }, {
            field: "DivisionOffice",
            title: $scope.Labels.DivisionOffice,
            filterable: false
        }, {
            field: "FirmName",
            title: $scope.Labels.FirmName,
            filterable: false
        }, {
            field: "FirmOffice",
            title: $scope.Labels.FirmOffice,
        }, {
            field: "InvoiceDt",
            title: $scope.Labels.InvoiceDt,
            template: "#= kendo.toString(kendo.parseDate(InvoiceDt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
            width:"5%"
        }, {
            field: "ReceiptDt",
            title: $scope.Labels.ReceiptDt,
            template: "#= kendo.toString(kendo.parseDate(ReceiptDt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
            filterable: false,
            width: "5%"
        }, {
            field: "Matter",
            title: $scope.Labels.MatterName
        }, {
            field: "MatterId",
            //filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } },
            //template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterId#, $event)">#=MatterId#</a>',
            title: $scope.Labels.MatterId,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "4%"
        }, {
            field: "InvoiceId",
            filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } },
            template: '<a href="##" ng-click="ShowInvoiceInfoPopup(#=InvoiceId#, $event)">#=InvoiceId#</a>',
            title: $scope.Labels.InvoiceId, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "4%"
        }, {
            field: "ClaimNumber",
            title: $scope.Labels.ClaimNumber,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "7%"
        }, {
            field: "ClaimRepName",
            title: $scope.Labels.ClaimRepName
        }, {
            field: "FirmInvoiceNo",
            title: $scope.Labels.FirmInvoiceNo,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "6%"
        }, {
            field: "CheckedOutByName",
            title: $scope.Labels.Locked,
            width: "7%"
        }];

    $scope.takeSearchData = function (invoicegridsortColumn, divisions, divOffices, gridFilter, iStartRecord, iPageSize, firms, receiptDateFrom, receiptDateTo) {
        
        if (typeof $scope.SearchValue == 'undefined')
            $scope.SearchValue = null;
      
        if ($scope.rTree.dataType == 'mat') {
            $scope.SelectedMatterIdForTransfer = null;

            return {
                iEnvId: profileData.EnvId,
                sOfficeOnlyAccessInd: 'N',
                iEmployeeId: profileData.EmployeeId,
                searchCriteriaId: $scope.SearchCriteria == null ? "1" : $scope.SearchCriteria,
                searchValue: $scope.SearchValue,
                sSortClause: invoicegridsortColumn,
                divisions: divisions==""? []: divisions.split(","),
                divOffices:divOffices==""? [] : divOffices.split(","),
                gridFilter: gridFilter,
                iStartRecord: iStartRecord,
                iPageSize: iPageSize
            };

        } else {
            var strMileStone;
            switch ($scope.rTree.invoices.actionType) {
                case 'del':
                    strMileStone = 'NOT';
                    break;
                case 'trsf':
                    strMileStone = 'NOT';
                    break;
                case 'rls':
                    strMileStone = 'REL';
                    break;
                case 'upd':
                    strMileStone = 'FIN,IRE,RCO,APL,RAP';
                    break;
                case 'cnl':
                    {
                        switch ($scope.rTree.invoices.cancel.actionType) {
                            case 'fin':
                                strMileStone = 'FIN';
                                break;
                            case 'app':
                                strMileStone = 'APL,RAP';
                                break;
                            case 'rec':
                                strMileStone = 'RCO';
                                break;
                        }
                    }
            }
            return {
                iEnvId: _envID,
                sOfficeOnlyAccessInd: 'N',
                iEmployeeId: _employeeId,
                sWhereClause: null,
                sSortClause: null,
                sMilestone: strMileStone,
                searchCriteriaId: $scope.SearchCriteria == null ? "1" : $scope.SearchCriteria,
                searchValue: $scope.SearchValue,
                divisions: divisions == "" ? [] : divisions.split(","),
                divOffices: divOffices == "" ? [] : divOffices.split(","),
                gridFilter: gridFilter,
                iStartRecord: iStartRecord,
                iPageSize: iPageSize,
                firms: firms == "" ? [] : firms.split(","),
                receiptDateFrom: receiptDateFrom,
                receiptDateTo: receiptDateTo
            };
        }
    }

    $scope.clearButtonPressed = function () {
        $scope.MatterSearchCriteria = {};
        $scope.InvoiceSearchCriteria = {};

        $('#divisionitems').data("kendoMultiSelect").value([]);
        $('#divisionHeader').prop("checked", false);
        $('#divisionitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").removeAttr('checked');
        });
        $('#DivisionOfficeitems').data("kendoMultiSelect").value([]);
        $('#DivisionOfficeHeader').prop("checked", false);
        $('#DivisionOfficeitems_listbox').find("li").each(function () {
            if ($(this).find("input").is(":checked") == true)
                $(this).find("input").removeAttr('checked');
        });

        $scope.clearAll();
    };

    $scope.clearAll = function () {
        $scope.clearFilter();
        $scope.SearchValue = null;
        $scope.initRadioButtons();
        $scope.EnableSearch = false;
        $scope.MatterTextBoxDisabled = $scope.EnableSearch
    };

    $scope.clearFilter = function () {
        $scope.showInvoiceGrid = false;
        $scope.showMessage = true;

        $('#searchByComboBox').data("kendoComboBox").value("1");
        $("#searchText").val(null);

        $('#filterFirms').val("");
        $scope.filterForFirms = "";
        $scope.filterFirms();
        var checkedIds = {};
        $('#receiptFrom').data('kendoDatePicker').value("");
        $('#receiptTo').data('kendoDatePicker').value("");

        $('#receiptFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#receiptTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptTo').data('kendoDatePicker').max(new Date(2099, 12, 31));
    }

    $scope.SearchCriteriaDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getMaintenanceSearchCriteriaAPI,
                   {
                       envId: _envID,
                       companyId: _companyId,
                       matter: $scope.showMatterGrid
                   })
                    .success(function (result) {
                       if (result !== null) {
                           options.success(result);
                           var searchCriteriaCtrl = $("#searchByComboBox").data("kendoComboBox");
                           if (!$scope.CanSelectCriteria) {
                               searchCriteriaCtrl.select(0);
                               $scope.SearchCriteria = "1";
                               $scope.CanSelectCriteria = false;
                           }
                       }
                    })
                    .error(function (result) {
                       options.error(result);
                   });
            }
        },
        schema: {
            model: {
                id: "InvoiceSearchCriteriaID",
                fields: {
                    InvoiceSearchCriteriaID: { type: "string" },
                    InvoiceSearchCriteriaDesc: { type: "string" }
                }
            }
        }
    });

    $scope.SearchCriteriaDataSourceMatter = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getMatterMaintenanceSearchCriteriaAPI, {})
                    .success(function (result) {
                        if (result !== null) {
                            options.success(result);
                            var searchCriteriaCtrl = $("#searchByComboBox").data("kendoComboBox");
                            if (!$scope.CanSelectCriteria) {
                                searchCriteriaCtrl.select(0);
                                $scope.SearchCriteria = "1";
                                $scope.CanSelectCriteria = false;
                            }
                        }
                    })
                    .error(function (result) {
                        options.error(result);
                    });
            }
        },
        schema: {
            model: {
                id: "InvoiceSearchCriteriaID",
                fields: {
                    InvoiceSearchCriteriaID: { type: "string" },
                    InvoiceSearchCriteriaDesc: { type: "string" }
                }
            }
        }
    });

    $scope.OpenMatterTransfer = function () {
        matterTransferScope.OpenMatterTransfer($scope.SelectedMatterIdForTransfer, $scope.matterTransferWindow);
    }

    $scope.OpenBulkMatterTransfer = function () {
        matterBulkTransferScope.OpenBulkMatterTransfer($scope.rTree.matters.transfer.actionType, $scope.bulkMatterTransferWindow);
    }

    $scope.CloseBulkMatterTransfer = function () {
        $scope.bulkMatterTransferWindow.destroy();
    }

    $scope.CloseMatterWindow = function () {
        $scope.matterGrid.dataSource.read();
    }

    $scope.OpenInvoiceTransfer = function () {
        invoiceTransferScope.InvTransferOpen($scope.SelectedInvoiceIdForTransfer, $scope.SelectedInvRow, $scope.dialogTransfer);
    }

    $scope.OpenInvoiceUpdate = function () {
        invoiceUpdateScope.InvUpdateOpen($scope.SelectedInvoiceIdForTransfer, $scope.SelectedInvRow, $scope.dialogUpdate);
    }

    $scope.OpenInvoiceFinalization = function () {
        invoiceFinalizationScope.InvFinalizationOpen($scope.SelectedInvoiceIdForTransfer, $scope.SelectedInvRow, $scope.dialogFinalization);
    }

    $scope.CloseInvoiceWindow = function () {
        $scope.mInvoiceGrid.dataSource.read();
    }

    function getIds() {
        for (var i = 0; i < $scope.selectedIds.length; i++) {
            if (i == 0) {
                sInvoiceIds = $scope.selectedIds[i];
                ismInvoiceIds = $scope.selectedIsmIds[i];
            }
            else {
                sInvoiceIds += "," + $scope.selectedIds[i];
                ismInvoiceIds += "," + $scope.selectedIsmIds[i];
            }
        }
    }

    function getMatterIds() {
        for (var i = 0; i < $scope.selectedMatterIds.length; i++) {
            if (i == 0)
                sMatterIds = $scope.selectedMatterIds[i];
            else
                sMatterIds += "," + $scope.selectedMatterIds[i];
        }
    }

    function ButtonValidations() {
        $scope.btnDisable = true;
        if (($scope.rTree.dataType == 'mat') && ((($scope.rTree.matters.actionType == 'del') && ($scope.selectedMatterIds.length > 0)) || (($scope.rTree.matters.actionType != 'del') && $scope.SelectedMatterIdForTransfer !== null))) {
            $scope.btnDisable = false;
        }
        
        if (($scope.rTree.dataType == 'inv') && (((($scope.rTree.invoices.actionType == 'del') && ($scope.selectedIds.length > 0)) || (($scope.rTree.invoices.actionType == 'cnl') && ($scope.selectedIds.length > 0)) || (($scope.rTree.invoices.actionType != 'del') && $scope.SelectedInvoiceIdForTransfer !== null)) || (($scope.rTree.invoices.actionType == 'rls') && ($scope.selectedIds.length > 0)) || (($scope.rTree.invoices.actionType != 'rls') && $scope.SelectedInvoiceIdForTransfer !== null))) {
            $scope.btnDisable = false;
        }
    }

    $("#btnContinue").on("click", function () {
        if ($("#btnContinue").attr("disabled") != "disabled") {
            getIds();
            getMatterIds();
            switch ($scope.rTree.dataType) {
                case 'mat':
                    switch ($scope.rTree.matters.actionType) {
                        case 'del':
                            bootbox.dialog({
                                message: $scope.Labels.DeleteMsgMatter,
                                title: $scope.Labels.LegalSolutionsSuite,
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            lssAPIFactory.lssAPIConnect('POST', deleteMaintMatterAPI,
                                            {
                                                iEnvId: _envID,
                                                matterIds: sMatterIds,
                                                budgetId: 0,
                                                iEmpId: _employeeId
                                            }).success(function (result) {
                                                for (var i = 0; i < result.length; i++) {
                                                    var allDeleted = true;
                                                    if (result[i].ReturnCode == 100) {
                                                        //bootbox.alert({
                                                        //    message: "Invoice or Pre-Invoice activity exists for matter with id = " + result[i].MatterId + ". The matter cannot be deleted.",
                                                        //    title: "An Error has Occured"
                                                        //});

                                                        var message = "Invoice or Pre-Invoice activity exists for matter with id = " + result[i].MatterId + ". The matter cannot be deleted.";
                                                        showLssNotification('', message, 'Success');

                                                        allDeleted = false;
                                                    }
                                                    if (result[i].ReturnCode == 101) {
                                                        //bootbox.alert({
                                                        //    message: "Matters created using claim data from ClaimCenter cannot be deleted.",
                                                        //    title: "An Error has Occured"
                                                        //});

                                                        showLssNotification('', "Matters created using claim data from ClaimCenter cannot be deleted.", 'Success');

                                                        allDeleted = false;
                                                    }
                                                }
                                                if (allDeleted) {
                                                    //bootbox.alert({
                                                    //    message: "Operation Successful",
                                                    //    title: "Operation Successful"
                                                    //});

                                                    showLssNotification('', "Operation Successful", 'Success');
                                                }
                                                $scope.selectedMatterIds = [];
                                                $scope.matterGrid.dataSource.read();
                                            })
                                                .error(function (result) {
                                                    options.error(result);
                                                });
                                        }
                                    },
                                    NO: {
                                        label: "No"
                                    }
                                }
                            });
                            break;
                        case 'trsf':
                            switch ($scope.rTree.matters.transfer.actionType) {
                                case 'div':
                                    if ($scope.SelectedMatterIdForTransfer === null) {
                                        //bootbox.dialog({ message: $scope.Labels.MatterTransferredpopup, title: "Alert" });
                                        showLssNotification('', $scope.Labels.MatterTransferredpopup, 'Alert');
                                    }
                                    else {
                                        $("#matterTransferWindow").html("");
                                        //$scope.matterTransferWindow.unbind("activate");
                                        $scope.matterTransferWindow.refresh({
                                            url: "Views/Admin/Maintenance/MatterTransfer.htm"
                                        });

                                        $scope.matterTransferWindow.title("Transfer Matter");
                                        $scope.matterTransferWindow.bind("activate", $scope.OpenMatterTransfer);
                                        $scope.matterTransferWindow.bind("close", $scope.CloseMatterWindow);
                                        $scope.matterTransferWindow.open().center();

                                    }

                                    break;
                            }
                            break;
                    }
                    break;
                case 'inv':
                    switch ($scope.rTree.invoices.actionType) {
                        case 'del':
                            
                            if ($scope.selectedIds.length != 0) {
                                bootbox.dialog({
                                    message: $scope.Labels.DeleteMsg,
                                    title: $scope.Labels.LegalSolutionsSuite,
                                    buttons: {
                                        Yes: {
                                            label: "Yes",
                                            callback: function () {
                                                lssAPIFactory.lssAPIConnect('POST', deleteMaintInvoiceAPI,
                                                {
                                                    iEnvId: _envID,
                                                    iInvoiceId: sInvoiceIds,
                                                    iIsmInvoiceId: ismInvoiceIds,
                                                    iEmpId: _employeeId
                                                }).
                                                success(function (result) {
                                                    //showLssMessage($scope.Labels.LegalSolutionsSuite, result);
                                                    showLssNotification('', result, 'Success');
                                                    $scope.selectedIds = [];
                                                    $scope.selectedIsmIds = [];
                                                    $scope.mInvoiceGrid.dataSource.read();
                                                    $scope.SearchValue = "";
                                                })
                                                .error(function (result) {
                                                    //showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseJSON.ExceptionMessage);
                                                    showLssNotification('', result.responseJSON.ExceptionMessage, 'Success');
                                                    $scope.selectedIds = [];
                                                    $scope.selectedIsmIds = [];
                                                    $scope.mInvoiceGrid.dataSource.read();
                                                    $scope.SearchValue = "";
                                                });
                                            }
                                        },
                                        NO: {
                                            label: "No"
                                        }
                                    }
                                });
                            }
                            break;
                        case 'trsf':
                            $scope.dialogTransfer.title($scope.Labels.InvoiceTransfe);
                            $scope.dialogTransfer.unbind("activate");
                            $scope.dialogTransfer.bind("activate", $scope.OpenInvoiceTransfer);
                            $scope.dialogTransfer.unbind("close");
                            $scope.dialogTransfer.bind("close", $scope.CloseMatterWindow);
                            $scope.dialogTransfer.open().center();
                            break;
                        case 'rls':
                            bootbox.dialog({
                                message: $scope.Labels.ReleaseMsg,
                                title: $scope.Labels.LegalSolutionsSuite,
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            lssAPIFactory.lssAPIConnect('POST', releaseMaintInvoiceAPI,
                                            {
                                                iEnvId: _envID,
                                                iInvoiceId: sInvoiceIds
                                            }).success(function (result) {
                                                //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.OperationSuccessful);
                                                showLssNotification('', $scope.Labels.OperationSuccessful, 'Success');
                                                $scope.selectedIds = [];
                                                $scope.selectedIsmIds = [];
                                                $scope.mInvoiceGrid.dataSource.read();
                                            }).error(function (result) {
                                            });
                                        }
                                    },
                                    NO: {
                                        label: "No"
                                    }
                                }
                            });

                            break;
                        case 'upd':
                            $scope.dialogUpdate.title($scope.Labels.InvoiceUpdate);
                            $scope.dialogUpdate.bind("activate", $scope.OpenInvoiceUpdate);
                            $scope.dialogUpdate.bind("close", $scope.CloseMatterWindow);
                            $scope.dialogUpdate.open().center();
                            break;
                        case 'cnl':
                            {
                                switch ($scope.rTree.invoices.cancel.actionType) {
                                    case 'fin':
                                        $scope.dialogFinalization.refresh({
                                            url: "Views/Admin/Maintenance/InvoiceFinalization.htm"
                                        });
                                        $scope.dialogFinalization.title($scope.Labels.InvoiceFinalization);
                                        $scope.dialogFinalization.bind("activate", $scope.OpenInvoiceFinalization);
                                        $scope.dialogFinalization.bind("close", $scope.CloseMatterWindow);
                                        $scope.dialogFinalization.open().center();
                                        break;
                                    case 'app':
                                        bootbox.dialog({
                                            message: $scope.Labels.CancelAppealMsg,
                                            title: $scope.Labels.CancelAppealTitle,
                                            buttons: {
                                                Yes: {
                                                    label: "Yes",
                                                    callback: function () {
                                                        lssAPIFactory.lssAPIConnect('POST', cancelAppealAPI,
                                                        {
                                                            iEnvId: _envID,
                                                            iInvoiceId: sInvoiceIds,
                                                            iEmpId: _employeeId
                                                        }).
                                                            success(function (result) {
                                                                //showLssMessage($scope.Labels.CancelAppealTitle, $scope.Labels.OperationSuccessful);
                                                                showLssNotification('', $scope.Labels.OperationSuccessful, 'Success');
                                                                $scope.selectedIds = [];
                                                                $scope.selectedIsmIds = [];
                                                                $scope.mInvoiceGrid.dataSource.read();
                                                            }).error(function (result) {
                                                            });
                                                    }
                                                },
                                                NO: {
                                                    label: "No"
                                                }
                                            }
                                        });
                                        break;
                                    case 'rec':
                                        bootbox.dialog({
                                            message: $scope.Labels.CancelReconsiderMsg,
                                            title: $scope.Labels.CancelReconsiderTitle,
                                            buttons: {
                                                Yes: {
                                                    label: "Yes",
                                                    callback: function () {
                                                        lssAPIFactory.lssAPIConnect('POST', cancelReconsiderationAPI,
                                                       {
                                                           iEnvId: _envID,
                                                           iInvoiceId: $scope.SelectedInvoiceIdForTransfer,
                                                           iEmpId: _employeeId
                                                       }).
                                                            success(function (result) {
                                                                if (result[0].ReturnCode == "0") {
                                                                    //showLssMessage($scope.Labels.CancelReconsiderTitle, $scope.Labels.OperationSuccessful);
                                                                    showLssNotification('', $scope.Labels.OperationSuccessful, 'Success');
                                                                    $scope.selectedIds = [];
                                                                    $scope.selectedIsmIds = [];
                                                                    $scope.mInvoiceGrid.dataSource.read();
                                                                }
                                                                else {
                                                                    switch (result[0].ReturnCode) {
                                                                        case "-1":
                                                                            //showLssMessage($scope.Labels.CancelReconsiderTitle, $scope.Labels.ReconsiderationMsg1);
                                                                            showLssNotification('', $scope.Labels.ReconsiderationMsg1, 'Success');
                                                                            $scope.selectedIds = [];
                                                                            $scope.selectedIsmIds = [];
                                                                            $scope.mInvoiceGrid.dataSource.read();
                                                                            break;
                                                                        case "-2":
                                                                            //showLssMessage($scope.Labels.CancelReconsiderTitle, $scope.Labels.ReconsiderationMsg2);
                                                                            showLssNotification('', $scope.Labels.ReconsiderationMsg2, 'Success');
                                                                            $scope.selectedIds = [];
                                                                            $scope.selectedIsmIds = [];
                                                                            $scope.mInvoiceGrid.dataSource.read();
                                                                            break;
                                                                        default:
                                                                            //showLssMessage($scope.Labels.CancelReconsiderTitle, $scope.Labels.ReconsiderationMsg3);
                                                                            showLssNotification('', $scope.Labels.ReconsiderationMsg3, 'Success');
                                                                            $scope.selectedIds = [];
                                                                            $scope.selectedIsmIds = [];
                                                                            $scope.mInvoiceGrid.dataSource.read();
                                                                            break;
                                                                    }
                                                                }
                                                            }).error(function (result) {
                                                            });
                                                    }
                                                },
                                                NO: {
                                                    label: "No"
                                                }
                                            }
                                        });
                                        break;
                                }
                            }

                    }
                    break;
            }
        }
    });

    $scope.ShowMatterInfoPopup = function (matterId, $event) {
        $event.preventDefault();
        localStorageService.add("HideSaveAndCancelButtons", true);
        var params = { "matterId": matterId, "firmId": 0, 'PopupIndicator': $scope.PopupIndicator};
        commonLssService.setPopupParameters(params);
        //var _url = returnAppUrl(true) + "?popup=/Matter/Matter/MatterInfo/" + matterId + "," + 0 + "," + $scope.PopupIndicator;
        //showInModalWindow($("#dialogMatter"), $scope.Labels.MatterInformation, _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterInformationPage.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"),$scope.dialog, $scope.Labels.MatterInformation, _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }

    $scope.ShowInvoiceInfoPopup = function (invoiceId) {
        $scope.dialogDetails.title($scope.Labels.InvoiceInformation);
        $scope.dialogDetails.bind("activate", invoiceDetailsScope.Open(invoiceId, _envID));
        $scope.dialogDetails.open().center();
    }
    //});

    $scope.focusOnFirmGrid = function () {
        if ($($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input') > 0)) {
            $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[0]).focus();
        }
    };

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

    var ds; var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };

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
        firmsgrid.table.on("click", ".k-checkbox", selectRowFirm);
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
            },
            itemTemplate: "<input type='checkbox' /> #:data.DivisionName#",
            headerTemplate: "<div><input type='checkbox' id='divisionHeader' /><label> Select All</label></div>",
            autoClose: false,
            // value: $scope.searchSelectedValues.listFirms,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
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

        $("#divisionitems").data("kendoMultiSelect").enable(false);
    }

    function bindDivisionOfficeMultiSelectControl() {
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
            // value: $scope.searchSelectedValues.listFirms,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
                if (this.value().length < 1) {
                    this.refresh();
                }
            }
        });

        $('#DivisionOfficeHeader').click(function () {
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


        $("#DivisionOfficeitems").data("kendoMultiSelect").enable(false);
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
    function selectRowFirm() {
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
        //$('.k-grid-content.k-auto-scrollable').removeClass('k-grid-content k-auto-scrollable');
    }

    $scope.InvoiceFilterActualValues = function () {
        $.ajax({
            url: getMaintenanceSupportDataAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                companyId: localStorageService.get("userProfileData").CompanyId,
                OfficeOnlyAccessInd: 'N',
                employeeId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                selectLoad(result);
            },
            error: function (result) {
            }
        });
    };

    $scope.InvoiceFilterActualValues();

    function GetInvoiceFilterDateRanges() {
        $.ajax({
            url: getInvoiceFilterDateRangesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                Phase: "HOM"
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.MinRecDate = "(" + result.MinRecDate + ")";
                $scope.MaxRecDate = "(" + result.MaxRecDate + ")";
            }
        });
    }

    function selectLoad(result) {
        $scope.dsDivisions = result.Divisions;
        $scope.dsDivisionOffices = result.DivisionOffices;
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

        $scope.InvoiceSearchCriteria = result.InvoiceSearchCriteria;
        $scope.MatterSearchCriteria = result.MatterSearchCriteria;

        bindDivisionMultiSelectControl();
        bindDivisionOfficeMultiSelectControl();
        bindFirmMultiSelectControl();
    }
}]);

function selectRow(Id, ismId) {
    var scope = angular.element(document.getElementById("MaintenanceDiv")).scope();
    var idx = scope.selectedIds.indexOf(Id);
    var ismIdx = scope.selectedIsmIds.indexOf(ismId);
    scope.btnDisable = true;

    if (idx > -1) {
        scope.selectedIds.splice(idx, 1);
        scope.selectedIsmIds.splice(ismIdx, 1); 
    }
    else {
        scope.selectedIds.push(Id);
        scope.selectedIsmIds.push(ismId);


        if ((scope.rTree.dataType == 'inv') && ((((scope.rTree.invoices.actionType == 'del') && (scope.selectedIds.length > 0)) || ((scope.rTree.invoices.actionType == 'cnl') && (scope.selectedIds.length > 0)) || ((scope.rTree.invoices.actionType != 'del') && scope.SelectedInvoiceIdForTransfer !== null)) || ((scope.rTree.invoices.actionType == 'rls') && (scope.selectedIds.length > 0)) || ((scope.rTree.invoices.actionType != 'rls') && scope.SelectedInvoiceIdForTransfer !== null))) {
            scope.btnDisable = false;
            scope.$apply();
        }
    }

    var isChecked = false;
    $('#mInvoiceGrid .k-grid-content').find('input[type=checkbox]').each(function (index, element) {
        if (element.checked) {
            isChecked = true;
        }
    });
    if (!isChecked) {
        scope.btnDisable = true;
        scope.$apply();
    }
    
};

