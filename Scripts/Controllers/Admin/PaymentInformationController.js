lssMvcApp.controllerProvider.register("PaymentInformationCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    //$scope.Labels = GetScreenLocalizationLabels("AdminPaymentInformation");
    //$scope.LabelsCommon = GetScreenLocalizationLabels("CommonScreenResources");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.checkedIdsExtractedPayments = {};
    $scope.checkedIdsPaymentErrors = {};

    $scope.callType = "CURRENT";
    $scope.hidePendingPayments = false;
    $scope.hideExtractedPayments = false;
    $scope.hidePaymentErrors = false;
    $scope.tempScrollTop = 0;
    $scope.setColumns1 = true;
    $scope.setColumns2 = true;
    $scope.setColumns3 = true;
    $scope.firstName = "";
    $scope.matterName = "";
    $scope.matterId = "";
    $scope.invoiceId = "";
    $scope.extractDate = "";
    $scope.resentAll = false;

    //kendo.ui.progress($("#PendingPaymentsGrid"), true);
    //kendo.ui.progress($("#ExtractedPaymentsGrid"), true);
    //kendo.ui.progress($("#PaymentErrorsGrid"), true);
    SetFocus('firstName', 500, 1);
    $scope.loadGrid = function () {
        $scope.setColumns1 = true;
        $scope.setColumns2 = true;
        $scope.setColumns3 = true;
        $scope.firstName = $('#firstName').val();
        $scope.matterName = $('#matterName').val();
        $scope.matterId = $('#matterId').val();
        $scope.invoiceId = $('#invoiceId').val();
        $scope.extractDate = $('#extractedDates').val();
        if ($scope.extractDate == "Not Selected") {
            $scope.extractDate = "";
        }

        switch ($scope.callType) {
            case "PENDING":
                // $scope.PendingPaymentsGridOptions.dataSource.read();
                var LoadPendingPaymentsGridDataSource = $("#PendingPaymentsGrid").data("kendoGrid");
                LoadPendingPaymentsGridDataSource.dataSource.page(1);
                break;
            case "CURRENT":
                // $scope.ExtractedPaymentsGridOptions.dataSource.read();
                var LoadExtractedPaymentsGridDataSource = $("#ExtractedPaymentsGrid").data("kendoGrid");
                LoadExtractedPaymentsGridDataSource.dataSource.page(1);
                break;
            case "ERROR":
                // $scope.PaymentErrorsGridOptions.dataSource.read();
                var LoadPaymentErrorsGridDataSource = $("#PaymentErrorsGrid").data("kendoGrid");
                LoadPaymentErrorsGridDataSource.dataSource.page(1);
                break;
        }

        switch ($scope.callType) {
            case "PENDING":
                $scope.hidePendingPayments = false;
                $scope.hideExtractedPayments = true;
                $scope.hidePaymentErrors = true;
                break;
            case "CURRENT":
                $scope.hidePendingPayments = true;
                $scope.hideExtractedPayments = false;
                $scope.hidePaymentErrors = true;
                break;
            case "ERROR":
                $scope.hidePendingPayments = true;
                $scope.hideExtractedPayments = true;
                $scope.hidePaymentErrors = false;
                break;
        }
    }

    $scope.clearFilter = function (e) {
        if (typeof e !== 'undefined') {
            e.preventDefault();
        }

        $('#extractedDates').data("kendoDropDownList").select(0);
        $('#firstName').val('');
        $('#matterName').val('');
        $('#matterId').val('');
        $('#invoiceId').val('');
        $('#extractedDates').val('');
        $scope.firstName = $('#firstName').val();
        $scope.matterName = $('#matterName').val();
        $scope.matterId = $('#matterId').val();
        $scope.invoiceId = $('#invoiceId').val();
        $scope.extractDate = $('#extractedDates').val();
        $scope.PendingPaymentsGridOptions.dataSource.read();
        $scope.ExtractedPaymentsGridOptions.dataSource.read();
        $scope.PaymentErrorsGridOptions.dataSource.read();
        $scope.hidePendingPayments = false;
        $scope.hideExtractedPayments = false;
        $scope.hidePaymentErrors = false;
    }

    $scope.reloadGrid = function (clearFilter) {

        if (typeof clearFilter !== 'undefined' && clearFilter == true) {
            $scope.clearFilter();
        }
        $scope.PendingPaymentsGridOptions.dataSource.read();
        $scope.ExtractedPaymentsGridOptions.dataSource.read();
        $scope.PaymentErrorsGridOptions.dataSource.read();

        $('[class*="k-i-"]').unbind();
        $('[class*="k-i-"]').bind('click', function (event) {
            if ($(event.target.parentElement).hasClass('k-state-disabled')) {
                event.preventDefault();
                event.stopPropagation();
            }
            else {
                $scope.CurrentGrid = '#' + event.target.closest("ul").id;
            }
        });
    }

    //angular.element(document).ready(function () {
    //$scope.reloadGrid(false);


    //});

    $("#extractedDates").kendoDropDownList({
        dataTextField: "ExtractedDate",
        autoBind: true,
        dataValueField: "ExtractedDate",
        dataSource: {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getExtractedDatesAPI,
                        async: true,
                        cache: false,
                        success: function (result) {
                            result.unshift({ "ExtractedDate": "Not Selected" });
                            options.success(result);
                        },
                    });
                }

            },
        }

    });

    $scope.GridSortData = [
                    {
                        key: "PaymentId", Value: "payment_id"
                    },
                    {
                        key: "InvoiceId", Value: "pay.invoice_id"
                    },
                    {
                        key: "MatterId", Value: "pay.matter_id"
                    },

                    {
                        key: "MatterName", Value: "mo.matter_name"
                    },
                    {
                        key: "ClaimNo", Value: "mo.claim_no"
                    },
                    {
                        key: "PaymentAmount", Value: "payment_amt"
                    },
                    {
                        key: "LawFirm", Value: "law_firm"
                    },
                    {
                        key: "FirmTaxId", Value: "firm_tax_id"
                    },
                    {
                        key: "LawFirmId", Value: "law_firm_id"
                    },

                    {
                        key: "ExtractedDate", Value: "EXTRACTED_DTM"
                    },
                    {
                        key: "FirmOfficeId", Value: "pay.firm_office_id"
                    },

                    {
                        key: "ClaimSplitInd", Value: "pay.claim_split_ind"
                    },
                    {
                        key: "InvoiceType", Value: "invoice_type"
                    },
                    {
                        key: "FirmInvoiceNo", Value: "firm_invoice_no"
                    },
                    //{
                    //    key: "PaymentAmount", Value: "payment_amt"
                    //},
                    {
                        key: "FinalDate", Value: "final_dt"
                    },
                    {
                        key: "ReconDate", Value: "recon_dt"
                    }
    ]

    $scope.sortOrderData = "";

    function sortColumn(sortData) {
        if (sortData.length != 0) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key == sortData[0].field) {
                    $scope.value = $scope.GridSortData[i].Value;

                    break;
                }
            }
            $scope.sortOrderData = 'order by ' + $scope.value + " " + sortData[0].dir + '';
        }
    }

    function filterColumn(filterData) {
        var gridFilter = [];
        if (filterData.length != 0) {
            for (var j = 0; j <= filterData.length - 1; j++) {
                for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                    if ($scope.GridSortData[i].key == filterData[j].field) {
                        var field = $scope.GridSortData[i].Value;
                        var value = filterData[j].value;
                        var operator = filterData[j].operator;
                        if (field == "recon_dt" || field == "final_dt" || field == "EXTRACTED_DTM") {
                            value = kendo.toString(kendo.parseDate(value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                        }
                        gridFilter.push({ field: field, operators: operator, value: value })
                    }
                }
            }
            return gridFilter;
        }
        return null;
    };

    $scope.PendingPaymentsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Pending Payments Grid Export', 'PendingPaymentsGrid'));
    // $scope.PendingPaymentsGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid     
    $scope.LoadPendingPaymentsGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {

                $scope.gridFilterData = [];
                if (options.data.sort != undefined && options.data.sort.length != 0) {
                    sortColumn(options.data.sort);

                }
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.gridFilterData = filterColumn(options.data.filter.filters);

                }

                $.ajax({
                    url: getPendingPayment,
                    dataType: "json",
                    contentType: 'application/json; charset=utf-8',
                    data:JSON.stringify({
                        callType: "PENDING",
                        firstName: $scope.firstName,
                        matterName: $scope.matterName,
                        matterId: parseInt($scope.matterId),
                        invoiceId:  parseInt($scope.invoiceId),
                        extractDate: $scope.extractDate,
                        PageNumber: parseInt(options.data.page),
                        TotalRecordToFetch: parseInt(options.data.pageSize),
                        sortOrder: $scope.sortOrderData,
                        filterData: $scope.gridFilterData
                    }),
                    type: 'POST',
                    cache: false,
                    success: function (result) {
                        $scope.PaymentsData = result;
                        localStorageService.add("PendingPayments", $scope.PaymentsData);
                        options.success($scope.PaymentsData)
                        $('[class*="k-i-"]').unbind();
                        $('[class*="k-i-"]').bind('click', function (event) {
                            if ($(event.target.parentElement).hasClass('k-state-disabled')) {
                                event.preventDefault();
                                event.stopPropagation();
                            }
                            else {
                                $scope.CurrentGrid = '#' + event.target.closest("ul").id;
                            }
                        });
                    },
                    error: function (result) {

                    }
                });
                if ($scope.setColumns1) {
                    commonLssService.SetColumnOrderFromCriteria('PendingPaymentsGrid');
                    $scope.setColumns1 = false;
                }
                //kendo.ui.progress($("#PendingPaymentsGrid"), false);
            }
        },
        serverPaging: true,
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.PendingPaymentsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PaymentId",
                fields: {
                    PaymentId: { type: "number" },
                    InvoiceId: { type: "number" },
                    MatterId: { type: "number" },
                    MatterName: { type: "string" },
                    ClaimNo: { type: "string" },
                    PaymentAmount: { type: "number" },
                    LawFirm: { type: "string" },
                    FirmTaxId: { type: "string" },
                    LawFirmId: { type: "number" },
                    ExtractedDate: { type: "string" },
                    FirmOfficeId: { type: "number" },
                    ClaimSplitInd: { type: "string" },
                    InvoiceType: { type: "string" },
                    FirmInvoiceNo: { type: "string" },
                    Total: { type: "number" }
                }
            },
            total: function (response) {

                if (response.length != 0) {
                    // localStorageService.add("PendingPayments", response[0].Total);
                    return response[0].Total;
                }

                else
                    return 0;

            }
        }
    });

    // Set Grid Column properties
    $scope.PendingPaymentsGridOptions.columns = [
        { field: "InvoiceId", title: $scope.Labels.InvoiceId, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } } },
        { field: "FirmInvoiceNo", title: $scope.Labels.FirmInvoiceNo, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "MatterId", title: $scope.Labels.MatterId, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } }, },
        { field: "MatterName", title: $scope.Labels.MatterName2 },
        { field: "ClaimNo", title: $scope.Labels.ClaimNbr, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "PaymentAmount", title: $scope.Labels.Amount, format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "LawFirm", title: $scope.Labels.LawFirm },
    ];
    $scope.PendingPaymentsGridOptions.dataSource = $scope.LoadPendingPaymentsGridDataSource;
    $scope.PendingPaymentsGridOptions.toolbar = [
  {
      template: '<a class="k-button" href="\\#"  ng-click="Print($event)" title="Print"> <i class="fa fa-print fa-2x" data-payment="PendingPayments"></i><br /></a>'
  }
    ];
    $scope.PendingPaymentsGridOptions.autoBind = true;
    $scope.PendingPaymentsGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Pending Payments Grid Export', 'PendingPaymentsGrid');
        $scope.JumpToPosition();
    }

    $scope.ExtractedPaymentsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Extracted Payments Grid Export', 'ExtractedPaymentsGrid'));
    //$scope.PendingPaymentsGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid 
    $scope.LoadExtractedPaymentsGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {

                $scope.gridFilterData = "";
                if (options.data.sort != undefined && options.data.sort.length != 0) {
                    sortColumn(options.data.sort);

                }
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.gridFilterData= filterColumn(options.data.filter.filters);

                }

                $.ajax({
                    url: getExtractedPayment,
                    dataType: "json",
                    contentType: 'application/json; charset=utf-8',
                    type: 'POST',
                    data: JSON.stringify({ callType: "CURRENT", firstName: $scope.firstName, matterName: $scope.matterName, matterId: $scope.matterId, invoiceId: $scope.invoiceId, extractDate: $scope.extractDate, PageNumber: options.data.page, TotalRecordToFetch: parseInt(options.data.pageSize), sortOrder: $scope.sortOrderData, filterData: $scope.gridFilterData }),
                    //data: {
                    //    callType: "CURRENT",
                    //    //firstName: $scope.firstName,
                    //    //matterName: $scope.matterName,
                    //    //matterId: $scope.matterId,
                    //    PaymentParameter: { "firstName": $scope.firstName, "matterName": $scope.matterName,"matterId": $scope.matterId },
                    //    invoiceId: $scope.invoiceId,
                    //    extractDate: $scope.extractDate,
                    //    PageNumber: options.data.page,
                    //    TotalRecordToFetch: parseInt(options.data.pageSize),
                    //    sortOrder: $scope.sortOrderData,
                    //    filterData: $scope.gridFilterData
                    //},
                    
                    cache: false,
                    success: function (result) {
                        $scope.PaymentsData = result;
                        localStorageService.add("ExtractedPayments", $scope.PaymentsData);
                        options.success($scope.PaymentsData)
                        $('[class*="k-i-"]').unbind();
                        $('[class*="k-i-"]').bind('click', function (event) {
                            if ($(event.target.parentElement).hasClass('k-state-disabled')) {
                                event.preventDefault();
                                event.stopPropagation();
                            }
                            else {
                                $scope.CurrentGrid = '#' + event.target.closest("ul").id;
                            }
                        });
                    },
                    error: function (result) {

                    }
                });
                if ($scope.setColumns2) {
                    commonLssService.SetColumnOrderFromCriteria('ExtractedPaymentsGrid');
                    $scope.setColumns2 = false;
                }
            }
        },
        serverPaging: true,
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.ExtractedPaymentsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PaymentId",
                fields: {
                    PaymentId: { type: "number" },
                    InvoiceId: { type: "number" },
                    MatterId: { type: "number" },
                    MatterName: { type: "string" },
                    ClaimNo: { type: "string" },
                    PaymentAmount: { type: "number" },
                    LawFirm: { type: "string" },
                    FirmTaxId: { type: "string" },
                    LawFirmId: { type: "number" },
                    ExtractedDate: { type: "string" },
                    FinalDate: { type: "date" },
                    ReconDate: { type: "date" },
                    FirmOfficeId: { type: "number" },
                    ClaimSplitInd: { type: "string" },
                    InvoiceType: { type: "string" },
                    FirmInvoiceNo: { type: "string" },
                    Total: { type: "number" }
                }
            },
            total: function (response) {

                if (response.length != 0) {
                    // localStorageService.add("ExtractedPayments", response[0].Total);
                    return response[0].Total;
                }

                else
                    return 0;

            }
        }
    });

    // Set Grid Column properties
    $scope.ExtractedPaymentsGridOptions.columns = [
        {
            title: 'Resend',
            headerTemplate: '<input type="checkbox" id="header-chbExtracted" class="k-checkbox"><label class="k-checkbox-label" style="font-weight:500 !important;" for="header-chbExtracted">Select All</label>',
            template: function (dataItem) {
                return '<input type="checkbox" id="{{dataItem.PaymentId}}" class="k-checkbox"><label class="k-checkbox-label" style="font-weight:500 !important;" for="{{dataItem.PaymentId}}"></label>'
            },
            width: 85,
            hidden: (localStorageService.get("userProfileData").CompanyTypeCode === "L")
        },
        { field: "InvoiceId", title: $scope.Labels.InvoiceId },
        { field: "FirmInvoiceNo", title: $scope.Labels.FirmInvoiceNo },
        { field: "MatterId", title: $scope.Labels.MatterId },
        { field: "MatterName", title: $scope.Labels.MatterName2 },
        { field: "ClaimNo", title: $scope.Labels.ClaimNbr },
        { field: "PaymentAmount", title: $scope.Labels.Amount, format: "{0:n2}" },
        { field: "LawFirm", title: $scope.Labels.LawFirm },
        { field: "FinalDate", title: $scope.Labels.FinalDt, template: "#=(FinalDate== null) ? ' ' : kendo.toString(kendo.parseDate(FinalDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "ReconDate", title: $scope.Labels.ReconDt, template: "#=(ReconDate== null) ? ' ' : kendo.toString(kendo.parseDate(ReconDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "ExtractedDate", title: $scope.Labels.ExtractDt },
    ];

    $scope.ExtractedPaymentsGridOptions.dataSource = $scope.LoadExtractedPaymentsGridDataSource;
    $scope.ExtractedPaymentsGridOptions.toolbar = [
    //    { template: '<a class="k-button" href="\\#"  title="Resend Payment" ng-click="resendPayment($event)"><i class="fa fa-share-square-o fa-2x" data-payment="ExtractedPayments"></i></a><a class="k-button" href="\\#" title="Print" ng-click="Print($event)"><i class="fa fa-print fa-2x" data-payment="ExtractedPayments"></i></a>' }
    { template: (localStorageService.get("userProfileData").CompanyTypeCode === "L") ? '<a></a>' : '<a class="k-button" href="\\#"  title="Resend Payment"  ng-click="resendPayment($event)"><i class="fa fa-share-square-o fa-2x" data-payment="ExtractedPayments"></i></a><a class="k-button" href="\\#" title="Print" ng-click="Print($event)"><i class="fa fa-print fa-2x" data-payment="ExtractedPayments"></i></a>' }
    ];
    $scope.ExtractedPaymentsGridOptions.autoBind = true;
    $scope.ExtractedPaymentsGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Extracted Payments Grid Export', 'ExtractedPaymentsGrid');
        $scope.checkedIdsExtractedPayments = {};
        $scope.ExtractedPaymentsGrid.table.on("click", ".k-checkbox", { grid: $scope.ExtractedPaymentsGrid, checkedList: $scope.checkedIdsExtractedPayments }, $scope.SelectRow);
        $scope.ExtractedPaymentsGrid.thead.on("click", "#header-chbExtracted", { grid: $scope.ExtractedPaymentsGrid, checkedList: $scope.checkedIdsExtractedPayments }, $scope.HeaderCheckboxChange);
        $scope.JumpToPosition();
    }

    $scope.PaymentErrorsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Payment Errors Grid Export', 'PaymentErrorsGrid'));
    //$scope.PendingPaymentsGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid 
    $scope.LoadPaymentErrorsGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {
                $scope.gridFilterData = "";
                if (options.data.sort != undefined && options.data.sort.length != 0) {
                    sortColumn(options.data.sort);

                }
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.gridFilterData= filterColumn(options.data.filter.filters);

                }

                $.ajax({
                    url: paymentError,
                    dataType: "json",
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        callType: "ERROR",
                        firstName: $scope.firstName,
                        matterName: $scope.matterName,
                        matterId: $scope.matterId,
                        invoiceId: $scope.invoiceId,
                        extractDate: $scope.extractDate,
                        PageNumber: options.data.page,
                        TotalRecordToFetch: parseInt(options.data.pageSize),
                        sortOrder: $scope.sortOrderData,
                        filterData: $scope.gridFilterData
                    }),
                    type: 'POST',
                    cache: false,
                    success: function (result) {

                        $scope.PaymentsData = result;
                        localStorageService.add("PaymentErrors", $scope.PaymentsData);
                        options.success($scope.PaymentsData)
                        $('[class*="k-i-"]').unbind();
                        $('[class*="k-i-"]').bind('click', function (event) {
                            if ($(event.target.parentElement).hasClass('k-state-disabled')) {
                                event.preventDefault();
                                event.stopPropagation();
                            }
                            else {
                                $scope.CurrentGrid = '#' + event.target.closest("ul").id;
                            }
                        });
                    },
                    error: function (result) {

                    }
                });
                if ($scope.setColumns3) {
                    commonLssService.SetColumnOrderFromCriteria('PaymentErrorsGrid');
                    $scope.setColumns3 = false;
                }
            }
        },
        serverPaging: true,
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.PaymentErrorsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PaymentId",
                fields: {
                    PaymentId: { type: "number" },
                    InvoiceId: { type: "number" },
                    MatterId: { type: "number" },
                    MatterName: { type: "string" },
                    ClaimNo: { type: "string" },
                    PaymentAmount: { type: "number" },
                    LawFirm: { type: "string" },
                    FirmTaxId: { type: "string" },
                    LawFirmId: { type: "number" },
                    ExtractedDate: { type: "string" },
                    FirmOfficeId: { type: "number" },
                    ClaimSplitInd: { type: "string" },
                    InvoiceType: { type: "string" },
                    FirmInvoiceNo: { type: "string" },
                    Total: { type: "number" }
                }
            },
            total: function (response) {


                if (response.length != 0) {
                    //localStorageService.add("PaymentErrors", response[0].Total);
                    return response[0].Total;
                }

                else
                    return 0;

            }
        }
    });

    // Set Grid Column properties
    $scope.PaymentErrorsGridOptions.columns = [
        {
            title: 'Resend',
            headerTemplate: '<input type="checkbox" id="header-chbError" class="k-checkbox"><label class="k-checkbox-label" style="font-weight:500 !important;" for="header-chbError">Select All</label>',
            template: function (dataItem) {
                return '<input type="checkbox" id="{{dataItem.PaymentId}}" class="k-checkbox"><label class="k-checkbox-label" style="font-weight:500 !important;" for="{{dataItem.PaymentId}}"></label>'
            },
            width: 85,
            hidden: (localStorageService.get("userProfileData").CompanyTypeCode === "L")
        },
        { field: "ErrorMsg", title: $scope.Labels.ErrorMsg },
        { field: "InvoiceId", title: $scope.Labels.InvoiceId },
        { field: "FirmInvoiceNo", title: $scope.Labels.FirmInvoiceNo },
        { field: "MatterName", title: $scope.Labels.MatterName2 },
        { field: "MatterId", title: $scope.Labels.MatterId },
        { field: "ClaimNo", title: $scope.Labels.Claim },
        { field: "PaymentAmount", title: $scope.Labels.Amount, format: "{0:n2}" },
        { field: "LawFirm", title: $scope.Labels.LawFirm },
    ];
    $scope.PaymentErrorsGridOptions.dataSource = $scope.LoadPaymentErrorsGridDataSource;
    $scope.PaymentErrorsGridOptions.toolbar = [
    // { template: true == true ? '<a class="k-button" href="\\#" title="Print" ng-click="Print($event)"><i class="fa fa-print fa-2x" data-payment="PaymentErrors"></i></a>' : '<a class="k-button" href="\\#"  title="Resend Payment"  ng-click="resendPayment($event)"><i class="fa fa-share-square-o fa-2x" data-payment="PaymentErrors"></i></a><a class="k-button" href="\\#" title="Print" ng-click="Print($event)"><i class="fa fa-print fa-2x" data-payment="PaymentErrors"></i></a>' }
     { template: (localStorageService.get("userProfileData").CompanyTypeCode === "L") ? '<a></a>' : '<a class="k-button" href="\\#"  title="Resend Payment"  ng-click="resendPayment($event)"><i class="fa fa-share-square-o fa-2x" data-payment="PaymentErrors"></i></a><a class="k-button" href="\\#" title="Print" ng-click="Print($event)"><i class="fa fa-print fa-2x" data-payment="PaymentErrors"></i></a>' }

    ];
    $scope.PaymentErrorsGridOptions.autoBind = true;
    $scope.PaymentErrorsGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Payment Errors Grid Export', 'PaymentErrorsGrid');
        $scope.checkedIdsPaymentErrors = {};
        $scope.PaymentErrorsGrid.table.on("click", ".k-checkbox", { grid: $scope.PaymentErrorsGrid, checkedList: $scope.checkedIdsPaymentErrors }, $scope.SelectRow);
        $scope.PaymentErrorsGrid.thead.on("click", "#header-chbError", { grid: $scope.PaymentErrorsGrid, checkedList: $scope.checkedIdsPaymentErrors }, $scope.HeaderCheckboxChange);
        $scope.JumpToPosition();
    }

    $scope.resendPayment = function (event) {

        event.preventDefault();
        var payment = $(event.target).data("payment");
        var checkedIds, callType;
        switch (payment) {
            case "ExtractedPayments":
                checkedIds = $scope.GetCheckedIds($scope.checkedIdsExtractedPayments);
                callType = "CURRENT";
                break;
            case "PaymentErrors":
                checkedIds = $scope.GetCheckedIds($scope.checkedIdsPaymentErrors);
                callType = "ERROR";
                break;
        }
        if (typeof checkedIds !== 'undefined' && checkedIds !== null && $scope.resentAll == false) {

            $.ajax({
                url: updateAPIURLWithData(resetPaymentsAPI, {
                    callType: callType,
                    paymentIds: JSON.stringify({ checkedIds: checkedIds }),
                    EmployeeId: localStorageService.get("userProfileData").EmployeeId
                }),
                dataType: "json",
                type: 'POST',
                cache: false,
                success: function (result) {
                    $scope.reloadGrid(true);
                },
                error: function (result) {
                }
            });
        }

        else {
            $.ajax({
                url: resetPaymentsAllAPI,
                dataType: "json",
                data: {
                    callType: callType,
                    firstName: $scope.firstName,
                    matterName: $scope.matterName,
                    matterId: $scope.matterId,
                    invoiceId: $scope.invoiceId,
                    extractDate: $scope.extractDate,
                    EmployeeId: localStorageService.get("userProfileData").EmployeeId
                },
                type: 'GET',
                cache: false,
                success: function (result) {
                    $scope.resentAll = false;
                    switch (callType) {
                        case "PENDING":
                            $scope.PendingPaymentsGridOptions.dataSource.read();
                            break;
                        case "CURRENT":
                            $scope.ExtractedPaymentsGridOptions.dataSource.read();
                            $('#header-chbExtracted').attr('checked', false);
                            break;
                        case "ERROR":
                            $scope.PaymentErrorsGridOptions.dataSource.read();
                            $('#header-chbError').attr('checked', false);
                            break;
                    }
                },
                error: function (result) {
                }
            });
        }
    }

    $scope.SelectRow = function (event) {
        if (typeof this.checked !== 'undefined') {
            var checked = this.checked;
            var row = $(this).closest("tr");
            var grid = event.data.grid;
            var dataItem = grid.dataItem(row);
            var checkedIds = event.data.checkedList;

            checkedIds[dataItem.id] = checked;
            if (checked) {
                row.addClass("k-state-selected");
            } else {
                row.removeClass("k-state-selected");
            }
        }
    }

    $scope.HeaderCheckboxChange = function (event) {
        var checked = event.target.checked;
        if (checked) {
            $scope.resentAll = true;
        }
        else {
            $scope.resentAll = false;
        }
        event.data.grid.table.find('.k-checkbox').each(function (idx, item) {
            if (checked) {
                if (!($(item).closest('tr').is('.k-state-selected'))) {
                    $(item).click();
                }
            } else {
                if ($(item).closest('tr').is('.k-state-selected')) {
                    $(item).click();
                }
            }
        });
    }

    $scope.GetCheckedIds = function (list) {
        var checked = [];
        for (var i in list) {
            if (list[i]) {
                checked.push(i);
            }
        }
        return checked;
    }

    function gridData(pageNumber, TotalRecord, apiUrl, payment) {

        $.ajax({
            url: apiUrl,
            dataType: "json",
            async: false,
            data: {
                callType: callType,
                firstName: $scope.firstName,
                matterName: $scope.matterName,
                matterId: $scope.matterId,
                invoiceId: $scope.invoiceId,
                extractDate: $scope.extractDate,
                PageNumber: pageNumber,
                TotalRecordToFetch: TotalRecord,
                sortOrder: $scope.sortOrderData,
                filterData: $scope.gridFilterData
            },
            type: 'GET',
            cache: false,
            success: function (result) {
                $scope.printableData = result;

            },
            error: function (result) {
            }
        });
    }

    $scope.Print = function (event) {

        var PrintableData = "";
        event.preventDefault();
        var payment = $(event.target).data("payment");
        switch (payment) {
            case "ExtractedPayments":
                PrintableData = localStorageService.get("ExtractedPayments");
                break;
            case "PaymentErrors":
                PrintableData = localStorageService.get("PaymentErrors");
                break;
            case "PendingPayments":
                PrintableData = localStorageService.get("PendingPayments");
                break;
        }
        if (PrintableData !== null) {
            PrintTrackCode(PrintableData, payment)
        }
    }
    function PrintTrackCode(data, PrintableData) {
        var printWindow = window.open('', '', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=500,width=700');
        printWindow.document.write('<html><head><title></title>');
        printWindow.document.write('</head><body >');
        switch (PrintableData) {
            case "ExtractedPayments":
                printWindow.document.write(ExtractedPayments(data));
                break;
            case "PaymentErrors":
                printWindow.document.write(PaymentErrors(data));
                break;
            case "PendingPayments":
                printWindow.document.write(PendingPayments(data));
                break;
        }
        printWindow.document.write('</body></html>');
        $('.Printtable').css('display', 'none');
        printWindow.document.close();
        printWindow.print();

    }
    function PaymentErrors(data) {
        var body = document.body,
       tbl = document.createElement('table');
        tbl.style.width = '700px';
        tbl.style.borderCollapse = 'collapse';
        tbl.setAttribute('class', 'Printtable');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:22px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Payment information'));

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: left;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Payment Errors Print Report'));
        td.setAttribute('style', 'border:1px solid black');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.ErrorMsg));
        td.setAttribute('style', 'border:1px solid black');

        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.InvoiceId));
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td.appendChild(document.createTextNode($scope.Labels.FirmInvoiceNo));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');



        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterId));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterName2));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');




        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.Amount));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.LawFirm));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.ExtractDt));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        for (var i = 0; i < data.length; i++) {
            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:12px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ErrorMsg));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].InvoiceId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].FirmInvoiceNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterName));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');



            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].PaymentAmount));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');
            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].LawFirm));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ClaimNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'font-size:12px;text-align:center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
            td.setAttribute('style', 'border:1px solid black');
            body.appendChild(tbl);


        }

        return tbl.outerHTML;
    }
    function ExtractedPayments(data) {
        var body = document.body,
         tbl = document.createElement('table');
        tbl.style.width = '700px';
        tbl.style.borderCollapse = 'collapse';
        tbl.setAttribute('class', 'Printtable');
        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:22px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Payment information'));

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: left;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Extracted Payments Print Report'));
        td.setAttribute('style', 'border:1px solid black');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:13px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.InvoiceId));
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        tr.setAttribute('style', 'font-size:13px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td.appendChild(document.createTextNode($scope.Labels.FirmInvoiceNo));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');



        tr.setAttribute('style', 'font-size:13px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterId));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterName2));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.ExtractDt));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.Amount));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.LawFirm));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.FinalDt));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.ReconDt));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.ClaimNbr));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        for (var i = 0; i < data.length; i++) {
            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:13px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].InvoiceId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');
            tr.setAttribute('style', 'font-size:13px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].FirmInvoiceNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');
            tr.setAttribute('style', 'font-size:13px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterName));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ClaimNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].PaymentAmount));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].LawFirm));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].FinalDate));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ReconDate));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');

            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ExtractedDate));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');
            body.appendChild(tbl);


        }

        return tbl.outerHTML;
    }
    function PendingPayments(data) {
        var body = document.body,
        tbl = document.createElement('table');
        tbl.style.width = '700px';
        tbl.style.borderCollapse = 'collapse';
        tbl.setAttribute('class', 'Printtable');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:22px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Payment information'));

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: left;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '190');
        td.appendChild(document.createTextNode('Pending Payments Print Report'));
        td.setAttribute('style', 'border:1px solid black');


        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.InvoiceId));
        td.setAttribute('style', 'border:1px solid black');

        td = tr.insertCell();
        td.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td.appendChild(document.createTextNode($scope.Labels.FirmInvoiceNo));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');




        tr.setAttribute('style', 'font-size:15px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterId));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        td.setAttribute('colspan', '19');
        td.appendChild(document.createTextNode($scope.Labels.MatterName2));
        td.style.textAlign = 'left';
        td.setAttribute('style', 'border:1px solid black');




        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.Amount));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.LawFirm));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        td = tr.insertCell();
        td.appendChild(document.createTextNode($scope.Labels.ClaimNbr));
        td.setAttribute('colspan', '19');
        td.setAttribute('style', 'border:1px solid black');


        for (var i = 0; i < data.length; i++) {
            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:12px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].InvoiceId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].FirmInvoiceNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterId));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].MatterName));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');





            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].PaymentAmount));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].LawFirm));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'border:1px solid black');


            td = tr.insertCell();
            td.appendChild(document.createTextNode(data[i].ClaimNo));
            td.setAttribute('colspan', '19');
            td.setAttribute('style', 'font-size:12px;text-align:center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
            td.setAttribute('style', 'border:1px solid black');

            body.appendChild(tbl);


        }

        return tbl.outerHTML;
    }
    $scope.JumpToPosition = function () {
        if ($scope.CurrentGrid != null) {
            setTimeout(function () {
                $($scope.CurrentGrid)[0].scrollIntoView();
                $scope.CurrentGrid = null;
            });
        }
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }
}]);
