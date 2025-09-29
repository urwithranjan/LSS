var profileData = localStorageService.get("userProfileData");
var invoiceSearchInfo = "";
var ReportAttachment = "";
var ReportInvoiceId = 0;
var applyFilter = 0;
var LetterType;
var ReconVersions = 1;
var ReconInvoiceId = "";
var ReconPhase = "";
var IspreliminaryReport;
var isDefaultSearch = true;

lssMvcApp.controllerProvider.register("InvoiceSearchCtrl", ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {
    updateTokens();
    $scope.sCalledBy = "";
    $scope.filterForFirms = "";
    var checkedIds = {};
    commonLssService.setTitle("Invoice Search");
    $scope.searchClicked = false;
    $scope.setColumns = true;
    var gridSource;
    var IsDocumentAttached;
    var InvoiceData_final;

    $scope.matterId = 0;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.EmployeeName = profileData.FirstName + " " + profileData.LastName;
    var DocInvoiceId = 0;
    var InvoicesMulti = [];
    var multipleInvoicesId = [];
    var multipleUids = [];
    $scope.IsMultiReceiptsExists = true;
    $scope.ReportName = "";

    $scope.searchSelectedValues = {};
    $scope.searchSelectedValues.sortOrder = "";
    $scope.searchSelectedValues.sortClause = "";
    $scope.IsNumeric = false;

    localStorageService.remove("sortingOrderArr");
    var sortingOrderArr = [];

    $scope.receiptFromOptions = {};
    $scope.receiptToOptions = {};
    $scope.invoiceFromOptions = {};
    $scope.invoiceToOptions = {};
    $scope.finalizationFromOptions = {};
    $scope.finalizationToOptions = {};

    $scope.ssoinvoice = localStorageService.get("ssoinvoice");

    localStorageService.add("invoiceSortXml", "");
    GetInvoiceFilterDateRanges();
    $scope.ShowLineItemDetailsDiv = false;
    $scope.showInvGrid = false;
    $scope.ShowInvoiceSearchTitle = true;
    $scope.ShowInvoiceSearchDiv = true;
    $scope.HideInvoiceDataDiv = true;
    $scope.disableDocumentButton = true;
    $scope.disableViewInvoiceButton = true;
    $scope.ShowDocumentGridDiv = false;
    $scope.ShowReportDiv = false;
    $scope.ShowReconVersionDiv = false;
    $scope.ReconWithNotes = false;
    $scope.RconVersions = 1;
    $scope.disableRecapButton = true;
    $scope.disableLIBtn = true;
    $scope.ShowRecapBulkDiv = false;
    $scope.ShowMatterLink = false;
    $scope.ShowMatterIdAsLinkInd = 'N';
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("MatterSummary");
    $scope.showMailPanel = false;
    $scope.showMail = function () {
        $scope.showMailPanel = true;
    }
    $scope.cancelEmail = function () {
        $scope.showMailPanel = false;
    }

    $("#txtDataitem").keypress(function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "invoice_id" || dataItem === "matter_id") {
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
        if (dataItem === "invoice_id" || dataItem === "matter_id") {
            $scope.IsNumeric = true;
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
        if (dataItem === "matter_id") {
            //var dataitem_len = txtDataitem.value;
            if (txtDataitem.value.length == 8 && e.which > 47 && e.which < 58) {
                $("#errmsg").html("Matter Id length exceeded").show().fadeOut("slow");
                return false;
            }
        }
    });

    $("#txtDataitem").bind("paste", function (e) {
        var dataItem = $("#listDataitem")[0].value;
        if (dataItem === "matter_id") {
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


    $scope.emailObject = {
        Labels: {
            SendButton: $scope.Labels.lblSendReport,
            PrintButton: $scope.Labels.PrintInvoice,
            To: $scope.Labels.EmailTo,
            CC: $scope.Labels.EmailCc,
            BCC: $scope.Labels.lblEmailBCc,
            Subject: $scope.Labels.EmailSubject,
            TextEntryArea: $scope.Labels.EmailBodyText,
            IncludeReceipts: $scope.Labels.IncludeReceipts
        },
        Flags: {
            ShowPrintButton: true,
            ShowCloseButton: true,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: false
        },
        MailTo: "",
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: ""
    }

    $.ajax({
        url: getsystemparentcoAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ExpandFilterInd = result[0].ExpandFilterSearchInd;
            $scope.ShowMatterIdAsLinkInd = result[0].ShowMatterIdAsLink;
        }
    });

    if (profileData.CompanyTypeCode === "D" && $scope.ShowMatterIdAsLinkInd==="Y" ) { $scope.ShowMatterLink = true; }
    $scope.DocumentGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Search Document Grid Export', 'ReceiptGrid'));
    $scope.DocumentGridSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetDocumentFileDetailsAPI,
                    type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        iEnvId: profileData.EnvId,
                        iInvoiceIds: DocInvoiceId,
                    }),
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);

                    }
                });
            }
        },
        pageSize: $scope.DocumentGridOptions.pageable.pageSize
    });
    $scope.DocumentGridOptions.dataSource = $scope.DocumentGridSource;
    $scope.DocumentGridOptions.autoBind = true;
    $scope.DocumentGridOptions.columns = [
        { field: "DocumentType", title: $scope.Labels.colDocumentType },
        { field: "InvoiceId", title: $scope.Labels.colInvoiceId, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "DocumentName", title: $scope.Labels.colDocumentName, template: "<a href=\"\\#\" onclick=\"\DownloadFile(#=Version#,#=DocmanId#); return false;\" >#= DocumentName #</a>" },
        { field: "Version", title: $scope.Labels.colVersion, minScreenWidth: mobileWidth },
        { field: "FileName", title: $scope.Labels.colFileName, minScreenWidth: mobileWidth },
        { field: "FileSize", title: $scope.Labels.colFileSize, minScreenWidth: mobileWidth },
        { field: "UploadedBy", title: $scope.Labels.colUploadedBy },
        { field: "UploadedDate", title: $scope.Labels.colUploadedDate, minScreenWidth: mobileWidth },
        { field: "AuthoredBy", title: $scope.Labels.colAuthoredBy, minScreenWidth: mobileWidth },
        { field: "AuthoredDate", title: $scope.Labels.colAuthoredDate, minScreenWidth: mobileWidth }]


    $scope.InvoiceLIGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Invoice Line Items Grid Export', 'InvoiceLIGrid'));

    $scope.InvoiceLIGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                var iInvoiceIds = localStorageService.get("selectedinvoices");
                if (iInvoiceIds == null) iInvoiceIds = 0;
                $.ajax({
                    url: getInvoiceLineItemsDataAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iInvoiceId: iInvoiceIds,
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }

                });
            }
        },
        pageSize: $scope.InvoiceLIGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceId",
                fields: {
                    InvoiceId: { type: "number" },
                    LiSeq: { type: "number" },
                    PhaseCd: { type: "string" },
                    LineItemTypeCD: { type: "string" },
                    Narrative: { type: "string" },
                    Timekeeper: { type: "string" },
                    TaskDate: { type: "date" },
                    SubmittedAmount: { type: "number" },
                    AuditedAmount: { type: "number" },
                    FinalAmount: { type: "number" },
                    ReconAmount: { type: "number" }
                }
            }
        }
    });

    $scope.InvoiceLIGridOptions.columns = [
        
        { field: "InvoiceId", title: "Invoice ID", width: "6%" },
        { field: "LiSeq", title: $scope.Labels.INSE_LiSeq, width: "4%" },
        { field: "TaskDate", title: $scope.Labels.INSE_TaskDate, template: "#= (TaskDate === null?' ':kendo.toString(kendo.parseDate(TaskDate), 'MM/dd/yyyy'))#", width: "6%" },
        { field: "LineItemTypeCD", title: $scope.Labels.INSE_LineItemTypeCD, width: "4%" },
        { field: "PhaseCd", title: $scope.Labels.INSE_Phase, width: "4%" },
        { field: "Timekeeper", title: $scope.Labels.INSE_Timekeeper, width: "6%" },
        { field: "Narrative", title: $scope.Labels.INSE_Narrative, width: "30%" },
        { field: "SubmittedAmount", title: $scope.Labels.INSE_SubmittedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "AuditedAmount", title: $scope.Labels.INSE_AuditedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "FinalAmount", title: $scope.Labels.INSE_FinalAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "ReconAmount", title: $scope.Labels.INSE_ReconAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
    ];

    $scope.InvoiceSearchGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Search Grid Export', 'InvoiceSearchGrid'));

    $scope.gridData =
                       {
                           PageNumber: 1,
                           TotalRecordToFetch: $scope.InvoiceSearchGridOptions.pageable.pageSize
                       };

    $scope.GetGridColumnName = function (field) {
        switch (field) {
            case "firm_invoice_no":
                return 'firm_invoice_no';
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
                return 'matter';
            case "adjuster_full_name":
                return 'AdjFullName';
            case "receipt_date":
                return 'ReceiptDate';
            case "base_amount":
                return 'BaseAmount';
            case "line_of_business_cd":
                return 'LineBussCode';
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
            default:
                return field;
        }
    };

    //Invoice Sort -- START HERE

    $scope.sortCriteria = function () {

        localStorageService.add("invPhaseCode", "HOM");
        var _url = returnAppUrl(true) + "/Views/Tools/InvoiceSearch/InvoiceSearchSort.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Invoice Sort", _url, $(window).width() - 850 + "px", $(window).height() - 300 + "px", null, $scope.onInvoiceSortClose);
    }

    $scope.onInvoiceSortClose = function () {
        if (JSON.parse(localStorageService.get("invoiceSortList")) != "") {
            $scope.SortList = JSON.parse(localStorageService.get("invoiceSortList"));
        }
        if (localStorageService.get("sortingOrderArr") != null)
            sortingOrderArr = localStorageService.get("sortingOrderArr");
        if (localStorageService.get("invoiceSortListForTextArea") != null)
            $("#txtSortitem")[0].value = localStorageService.get("invoiceSortListForTextArea");

        $scope.searchSelectedValues.sortOrder = localStorageService.get("invoiceSortXml");
        $scope.searchSelectedValues.sortClause = localStorageService.get("invoiceSortListOrderBy");
    }

    $scope.invoiceFiltersSave = function () {
        $.ajax({
            url: insertInvoiceSortCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phase: "HOM",
                xmlSort: $scope.searchSelectedValues.sortOrder === "" ? '<sort-order></sort-order>' : $scope.searchSelectedValues.sortOrder
            },
            async: true,
        });
    }
    //Invoice Sort -- END Of Sort HERE 

    $scope.InvoiceFilterSelectedValues = function () {
        $.ajax({
            url: getInvoiceSearchSortCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phase: "HOM"
            },
            cache: false,
            async: false,
            success: function (result) {
                var data = result.SortOrder;
                sortingOrderArr = data;
                var sequence = 0;
                var jsonString = '';
                var textAreaString = '';
                var dateRange;
                var sortorderby = '';
                var xmlString = '<sort-order>';
                for (var i = 0; i < data.length; i++) {
                    if (data[i].SortOrder !== null) {
                        sequence++;
                        jsonString += '{ field:"' + $scope.GetGridColumnName(data[i].InvoiceKey) + '", dir:"' + data[i].SortOrder + '"},';
                        textAreaString += data[i].InvoiceText + ": " + data[i].SortOrder + ",";
                        xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceKey + '">' + data[i].InvoiceText + '</field>';
                        if (sortorderby == "") {
                            sortorderby = data[i].InvoiceKey + " " + data[i].SortOrder;
                        } else {
                            sortorderby += "," + data[i].InvoiceKey + " " + data[i].SortOrder;
                        }
                        $scope.showInvGrid = true;
                    }
                }

                if (sortorderby !== '') {
                    sortorderby = 'ORDER BY ' + sortorderby;
                }

                xmlString = xmlString + '</sort-order>';
                $scope.searchSelectedValues.sortOrder = xmlString;
                if (result.divisions.length > 0) {
                    $scope.showInvGrid = true;
                    $scope.searchSelectedValues.divisions = parseJSONVal(result.divisions);
                    var divmultiselect = $("#divisionitems1").data("kendoMultiSelect");
                    divmultiselect.value($scope.searchSelectedValues.divisions);
                }
                if (result.firms.length > 0) {
                    $scope.showInvGrid = true;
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

                }
                if (result.divisionOffices.length > 0) {
                    $scope.showInvGrid = true;
                    $scope.searchSelectedValues.divisionOffices = parseJSONVal(result.divisionOffices);
                    var DivisionOfficemultiselect = $("#DivisionOfficeitems1").data("kendoMultiSelect");
                    DivisionOfficemultiselect.value($scope.searchSelectedValues.divisionOffices);
                }
                if (result.phases.length > 0) {
                    $scope.showInvGrid = true;
                    $scope.searchSelectedValues.phases = parseJSONVal(result.phases);
                    var PhaseitemsMultiselect = $("#phaseitems1").data("kendoMultiSelect");
                    PhaseitemsMultiselect.value($scope.searchSelectedValues.phases);
                }

                $scope.searchSelectedValues.sortOrder = xmlString;
                dateRange = result.FilterDates;
                if (dateRange.length != 0) {
                    $scope.showInvGrid = true;
                    $.each(dateRange, function (index, item) {
                        if (item.DateKey == 'receipt_dt') {
                            kendo.toString(item.FromDate, "MM/dd/yyyy");
                            $('#receiptFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                            $('#receiptTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                        }
                        else if (item.DateKey == 'invoice_dt') {
                            $('#invoiceFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                            $('#invoiceTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                        }
                        else if (item.DateKey == 'fin_dt') {
                            $('#FinalizationFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                            $('#FinalizationTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                        }
                    });
                }
                dataValues = result.DataFieldValues;
                var ddvalue = dataValues.dataField;
                var keepGoing = true;
                angular.forEach($scope.searchedInvoiceFilters, function (value, key) {
                    if (keepGoing) {
                        if (value.id == dataValues.dataField) {
                            ddvalue = value.id;
                            keepGoing = false;
                        }
                        else
                            ddvalue = null;
                    }
                });
                var comboSelect = $('#listDataitem').data("kendoComboBox");
                if (ddvalue != null) {
                    comboSelect.value(ddvalue);
                    $scope.filterType = dataValues.Comparison;
                    if (ddvalue === "invoice_id" || ddvalue === "matter_id") {
                        $scope.IsNumeric = true;
                    }
                    $("#txtDataitem")[0].value = dataValues.dataValue.replace("''", "'");
                    $scope.showInvGrid = true;
                }

                if ($scope.ssoinvoice) {
                    $scope.clearFilterSSO(); // New method calling for LSS-7329
                    $scope.showInvGrid = true;
                    var comboListDataitem = $('#listDataitem').data("kendoComboBox");
                    comboListDataitem.value('invoice_id');
                    $("#txtDataitem")[0].value = $scope.ssoinvoice;
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                }
                localStorageService.add("invoiceSortList", JSON.stringify(jsonString));
                localStorageService.add("invoiceSortListForTextArea", textAreaString);
                localStorageService.add("invoiceSortXml", xmlString);
                localStorageService.add("invoiceSortListOrderBy", sortorderby);
                $scope.onInvoiceSortClose();
            }
        });
    }

    //  New method for LSS-7329 [Changes start]
    $scope.clearFilterSSO = function () {
        $("#filterSortFin").css("background-color", "transparent");
        if (typeof $scope.searchSelectedValues !== 'undefined') {
            $scope.searchSelectedValues.divisions = [];
            $('#divisionHeader').prop("checked", false);
            $('#divisionitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            $scope.searchSelectedValues.divisionOffices = [];
            $('#DivisionOfficeHeader').prop("checked", false);
            $('#DivisionOfficeitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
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

            $scope.searchSelectedValues.phaseitems = [];
            $('#phaseHeader').prop("checked", false);
            $('#phaseitems_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });

            $scope.searchSelectedValues.sortOrder = "";
            sortingOrderArr = [];

        }
        $('#receiptFrom')[0].value = ""
        $('#receiptTo')[0].value = ""
        $('#invoiceFrom')[0].value = "";
        $('#invoiceTo')[0].value = "";
        $('#FinalizationFrom')[0].value = "";
        $('#FinalizationTo')[0].value = "";

        $("#txtDataitem")[0].value = "";

        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);
        $("#txtDataitem").attr("disabled", true);

        $("#txtSortitem")[0].value = "";

        var comboSelect = $('#listDataitem').data("kendoComboBox");
        comboSelect.value([]);
        applyFilter = 1;
        $scope.showInvGrid = false;
        //InsertInvoiceClearFilters();

    } // [Changes End]

    function parseJSONVal(objList) {
        if (objList !== null) {
            var jsonStr = objList;
            return jsonStr;
        }
        else {
            return [];
        }
    }

    $scope.InvoiceSearchGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $scope.gridData.PageNumber = options.data.page;
                $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                $scope.gridData.sort = options.data.sort;
                if ((options.data.sort != undefined) && (options.data.sort.length != 0)) {
                    $scope.gridData.direction = options.data.sort[0].dir;
                    $scope.gridData.field = options.data.sort[0].field;
                }

                $.ajax({
                    url: commonInvoiceDataForInvoiceSearchAPI,
                    data: $scope.GetSearchData(),
                    method: "POST",
                    cache: false,
                    success: function (result) {
                        localStorageService.remove("selectedinvoices");
                        multipleInvoicesId = [];
                        multipleUids = [];

                        if (result != undefined && result.length > 0) {
                            applyFilter = 0;
                            $scope.InvoiceSearchResult = result[0];
                            var formatter = new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'USD',
                                minimumFractionDigits: 2,
                            });
                            $scope.InvoiceSearchResult.TotalAmount = formatter.format($scope.InvoiceSearchResult.TotalAmount)
                        }
                        else {
                            if ($scope.InvoiceSearchResult != undefined) {
                                if ($scope.InvoiceSearchResult.TotalAmount != undefined) {
                                    var formatter = new Intl.NumberFormat('en-US', {
                                        style: 'currency',
                                        currency: 'USD',
                                        minimumFractionDigits: 2,
                                    });
                                    $scope.InvoiceSearchResult.TotalAmount = formatter.format(0);
                                    $scope.InvoiceSearchResult.TotalRows = 0
                                    $scope.$apply();
                                }
                            }

                        }


                        $.each(result, function (key, data) {
                            if (data.Milestone == "FIN") {
                                if (data.NonPanelDivInd === 'Y')
                                    data.PhaseCd = "FAR";
                                else if (data.NonPanelDivInd !== 'Y')
                                    data.PhaseCd = "RECAP";
                            }
                        });
                        options.success(result);
                        if ($scope.showInvGrid) {
                            if ($scope.ExpandFilterInd == "N") {
                                $scope.closeFilter();
                            }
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
        serverFiltering: true,
        serverSorting: true,
        total: function (response) {
            if (response && response.Total) {
                return response[0].TotalRows;
            }
            return 0;
        },
        pageSize: $scope.InvoiceSearchGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    ReceivedDate: {
                        type: "date"
                    },
                    FinalizedDate: {
                        type: "date"
                    },
                    OriginalAmount: {
                        type: "number"
                    },
                    MatterName: {
                        type: "string"
                    },
                    MatterID: {
                        type: "string"
                    },
                    InvoiceID: {
                        type: "number"
                    },
                    ClaimNumber: {
                        type: "string"
                    },
                    FirmID: {
                        type: "number"
                    },
                    FirmInvoiceNumber: {
                        type: "string"
                    },
                    PhaseCd: {
                        type: "string"
                    },
                    InvoiceDate: { type: "date" },
                    CheckNumber: { type: "string" },
                    PaymentDate: { type: "date" },
                    Currency: { type: "string" },
                    Division: { type: "string" },
                    DivisionOffice: { type: "string" },
                    FirmOffice: { type: "string" },
                    TotalRows: { type: "number" },
                    RecommendedPayment: {
                        type: "number"
                    }
                }
            },
            total: function (response) {
                if (response != '') {
                    var totalrows = response[0].TotalRows;
                    if (totalrows == 0)
                        return 0;
                    else
                        return totalrows;
                }
                else
                    return 0;
            }
        }
    });

    $scope.InvoiceSearchGridOptions.groupable = false;
    $scope.InvoiceSearchGridOptions.selectable = "row";
    $scope.InvoiceSearchGridOptions.columns = [
        { field: "ReceivedDate", title: $scope.Labels.colReceivedDate, minScreenWidth: mobileWidth, template: "#= kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", width: "5%" },
        { field: "OriginalAmount", title: $scope.Labels.colAmount, format: "{0:n2}", width: "5%", attributes: { "class": "textalignright" } },
        { field: "RecommendedPayment", title: 'Recommended Payment', format: "{0:n2}", width: "5%", attributes: { "class": "textalignright" } },
        { field: "MatterName", title: $scope.Labels.colMatterName, minScreenWidth: mobileWidth, width: "20%", attributes: { "class": "hasTooltip nowrap" } },

        /*{ field: "MatterID", title: $scope.Labels.colMatterId, width: "5%", attributes: { "class": "textalignright" } },*/

        {
            field: "MatterID", title: $scope.Labels.colMatterId,
            template: ($scope.ShowMatterLink == true) ? '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterID#, #=FirmID#, $event)">#=MatterID#</a>' : '',

            width: "5%", attributes: { "class": "textalignright" }
        },

        { field: "Firm", title: $scope.Labels.colFirm, minScreenWidth: mobileWidth, width: "20%", attributes: { "class": "hasTooltip nowrap" } },
        { field: "InvoiceID", title: $scope.Labels.colSummaryInvoiceId, template: "<a href=\"\\#\" onclick=\"\ViewInvoice(#=InvoiceID#); return false;\" >#= InvoiceID #</a>", width: "5%", attributes: { "class": "textalignright" } },
        { field: "ClaimNumber", title: $scope.Labels.colClaimNumber, minScreenWidth: mobileWidth, width: "7%" },
        { field: "FirmInvoiceNumber", title: $scope.Labels.colFirmInvoiceNumber, width: "7%" },
        { field: "PhaseCd", title: $scope.Labels.colPhase, minScreenWidth: mobileWidth, width: "4%" },
        { field: "InvoiceDate", title: $scope.Labels.colInvoiceDate, minScreenWidth: mobileWidth, template: "#= kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", width: "5%" },
        { field: "CheckNumber", title: $scope.Labels.colCheckNumber, minScreenWidth: mobileWidth, width: "6%" },
        { field: "PaymentDate", title: $scope.Labels.colPaymentDate, width: "6%", format: "{0:MM/dd/yyyy}" },
        { field: "Currency", title: $scope.Labels.colCurrency, minScreenWidth: mobileWidth, width: "4%" }
    ];

    $scope.ShowMatterInfoPopup = function (matterId, firmId, $event) {
        $event.preventDefault();
        var item = {};
        item.MATTER_ID = matterId;
        item.FirmId2 = firmId;
        window.location = returnFullUrl("/Matter/Matter/MatterInfo/" + item.MATTER_ID + "," + item.FirmId2 + "," + item.MATTER_ID + "");

    }

    $scope.InvoiceSearchGridOptions.detailInit = function (e) {
        loadReportButtons(e);
    }
    $scope.InvoiceSearchGridOptions.detailExpand = function (e) {
        loadReportButtons(e);
        var grid = $('#InvoiceSearchGrid').data('kendoGrid');
        grid.collapseRow(this.tbody.find('tr.k-master-row').not(e.masterRow));

        InvoicesMulti = [];
        multipleInvoicesId = [];
        multipleUids = [];
        grid.tbody.children('tr').removeClass("k-state-selected");
        $scope.CheckReconButton();

    }

    $scope.InvoiceSearchGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Invoice Search Grid Export', 'InvoiceSearchGrid');
        if ($scope.ssoinvoice) {
            var grid = $('#InvoiceSearchGrid').data('kendoGrid');
            grid.expandRow(".k-master-row:first");
            localStorageService.remove("ssoinvoice");
        }
        commonLssService.lssgridDatabound('InvoiceSearchGrid', e);
    }

    $('#InvoiceSearchGrid').on('click', '.k-master-row', function () {
        var row = this;
        var grid = $("#InvoiceSearchGrid").data("kendoGrid");
        var item = grid.dataItem(row);
        var allRows = grid.items();
        
        if (item != undefined) {
            if (multipleInvoicesId.indexOf(item.InvoiceID) === -1) {
                multipleInvoicesId.push(item.InvoiceID);
                multipleUids.push(item.uid);
                InvoicesMulti.push({ InvoiceID: item.InvoiceID, PhaseCd: item.PhaseCd });
            }
            else {
                multipleInvoicesId.splice(multipleInvoicesId.indexOf(item.InvoiceID), 1);
                multipleUids.splice(multipleUids.indexOf(item.uid), 1);
                InvoicesMulti.splice(InvoicesMulti.map(e => e.InvoiceID).indexOf(item.InvoiceID), 1);
                $(row).removeClass("k-state-selected");
            }
            $scope.CheckReconButton();
        }

        if (multipleUids.length > 0) {
            for (var i = 0; i < multipleUids.length; i++) {
                $.each(allRows, function (index, value) {
                     var row2 = $("#InvoiceSearchGrid").data("kendoGrid").tbody.find("tr[data-uid='" + multipleUids[i] + "']");
                     row2.addClass("k-state-selected");
                });
            }
        }

        localStorageService.remove("selectedinvoices");
        localStorageService.add("selectedinvoices", multipleInvoicesId.toString());

        $scope.CheckLineItemsButton();
    });

    $scope.CheckLineItemsButton = function () {
        if (multipleInvoicesId.length == 0) {
            $scope.disableLIBtn = true;
            $("#btnLineItems").css("opacity", "0.5");
        }
        else {
            $scope.disableLIBtn = false;
            $("#btnLineItems").css("opacity", "1");
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.CheckReconButton = function () {
        if (InvoicesMulti.length == 0) {
            $scope.disableRecapButton = true;
            $("#btnRecon").css("opacity", "0.5");
        } else {
            $scope.disableRecapButton = false;
            $("#btnRecon").css("opacity", "1");
            $.grep(InvoicesMulti, function (x) {
                if (x.PhaseCd != 'RECAP' && x.PhaseCd != 'RCO') {
                    $scope.disableRecapButton = true;
                    $("#btnRecon").css("opacity", "0.5");
                }
            });
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.BtnLIClick = function () {
        $scope.ShowLineItemGrid();
    }

    $scope.BtnRecapClick = function () {
        $scope.ShowInvoiceDataDiv = false;
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;
        $scope.ShowRecapBulkDiv = true;
        $("#SubjectMailRecap").val('Attached are multiple RECAP letters');
        $("#toMailRecap").val('');
        $("#cCMailRecap").val('');
        $("#BcCMailRecap").val('');
        $("#emailTextRecap").val('');
        let grid = $("#InvoiceSearchGrid").data("kendoGrid");

        let recapRows = grid.dataSource.data();
        $scope.RecapInvoices = new Array();

        $.each(recapRows, function (key, value) {
            if (value.PhaseCd == 'RECAP' || value.PhaseCd == 'RCO') {
                let selected = $.grep(InvoicesMulti, function (x) {
                    return value.InvoiceID == x.InvoiceID;
                });
                if (selected.length == 1) {
                    value.Selected = true;
                } else {
                    value.Selected = false;
                }
                $scope.RecapInvoices.push(value);
            }
        });

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    };

    $scope.closeRecapSend = function () {
        $scope.ShowRecapBulkDiv = false;
        $scope.ShowInvoiceDataDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
    };

    $scope.BtnRecapSendClick = function () {
        let RecapHeader = $("#RecapHeader")[0];
        var mailFrom = $("#RecapHeader").find("#fromMailRecap")[0];
        let mailTo = $("#RecapHeader").find("#toMailRecap")[0];
        let mailCC = $("#RecapHeader").find("#cCMailRecap")[0];
        let mailBCC = $("#RecapHeader").find("#BcCMailRecap")[0];
        let mailSubject = $("#RecapHeader").find("#SubjectMailRecap")[0];
        let emailText = $('#emailTextRecap')[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;

        let subject = $("#SubjectMailRecap").val();
        let ToAddr = $("#toMailRecap").val();
        let CCAddr = $("#cCMailRecap").val();
        let BCCAddr = $("#BcCMailRecap").val();
        let EmailTextt = $("#emailTextRecap").val();

        var validator = commonLssService.EmailValidation(RecapHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        if (validator.validate()) {
            let invoiceIds = new Array();
            $.grep($scope.RecapInvoices, function (x) {
                if (x.Selected == true) {
                    invoiceIds.push(x.InvoiceID);
                }
            });
            let grid = $("#InvoiceSearchGrid").getKendoGrid();
            kendo.ui.progress($("#RecapHeader"), true);
            var IsReceiptChecked;
            var IsReceiptAtt = $('#chkMultiReceipts').is(':checked');
            if (IsReceiptAtt == true)
                IsReceiptChecked = "Y";
            else
                IsReceiptChecked = "N";

            $.ajax({
                url: RecapSentBulkAPI,
                method: "POST",
                data: {
                    InvoiceId: invoiceIds,
                    InvoiceReportEmailUrl: invoiceReportEmailUrl,
                    sAttchedReceipt: IsReceiptChecked,
                    MailInfo: {
                        From: localStorageService.get("userProfileData").UserEmail,
                        To: ToAddr,
                        Cc: CCAddr,
                        Bcc: BCCAddr,
                        Subject: subject,
                        EmailText: EmailTextt
                    }
                },
                cache: false,
                success: function (result) {
                    if (result == true) {
                        showLssNotification('', $scope.Labels.ReportEmailSuccessMsg, 'success');
                    } else {
                        showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'success');
                    }
                    grid.clearSelection();
                    InvoicesMulti = [];
                    grid.refresh();
                    kendo.ui.progress($("#RecapHeader"), false);
                    $scope.ShowRecapBulkDiv = false;
                    $scope.ShowInvoiceDataDiv = false;
                    $scope.ShowInvoiceSearchTitle = true;
                    $scope.ShowInvoiceSearchDiv = true;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                },
                error: function (result) {
                    showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'success');
                    grid.clearSelection();
                    InvoicesMulti = [];
                    grid.refresh();
                    kendo.ui.progress($("#RecapHeader"), false);
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            });

        }
    };

    $("#InvoiceSearchGrid").kendoTooltip({
        filter: ".k-grid-content td.hasTooltip",
        position: "right",
        content: function (e) {
            var dataItem = $("#InvoiceSearchGrid").data("kendoGrid").dataItem(e.target.closest("tr"));
            var content = "Firm Name: " + dataItem.Firm + '<br/>';
            content = content + "Firm Office: " + dataItem.FirmOffice + '<br/>';
            content = content + "Division Office: " + dataItem.DivisionOffice + '<br/>';
            content = content + "Division: " + dataItem.Division + '<br/>';
            content = content + "Matter Name: " + dataItem.MatterName;
            return content;
        }
    });


    $scope.searchedInvoiceFilters = [
        {
            id: "invoice_id",
            name: "Invoice Id"
        },
        {
            id: "matter_id",
            name: "Matter Id"
        },
        {
            id: "claim_number",
            name: "Claim Number"
        },
        {
            id: "matter",
            name: "Matter Name"
        },
        {
            id: "firm_invoice_no",
            name: "Firm Invoice Number"
        },
        {
            id: "checked_out_by_employee_name",
            name: "Locked By(Begin with First Name)"
        },
        {
            id: "adjuster_full_name",
            name: "Claim Rep Name"
        },
        {
            id: "assigned_full_name",
            name: "Assigned Auditor(Non-Panel Only)"
        },
        {
            id: "related_matter_id",
            name: "Case Level ID(Non-Panel Only)"
        }
    ];

    $("#listDataitem").kendoComboBox({
        dataSource: { data: $scope.searchedInvoiceFilters, sort: { field: 'name', dir: 'asc' } },
        dataTextField: "name",
        dataValueField: "id",
        change: function () {
            fnRadioBtn(String($("#listDataitem").data("kendoComboBox").value()));
        }
    });

    $('#listDataitem').data("kendoComboBox").list.width("auto");
    function fnRadioBtn(selectValue) {
        $scope.IsNumeric = false;
        $("#txtDataitem").attr("disabled", false);
        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);

        switch (selectValue) {

            case "matter_id":
                {
                    $scope.IsNumeric = true;
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                    break;
                }
            case "invoice_id":
                {
                    $scope.IsNumeric = true;
                    $("#rdExact").prop("checked", true);
                    $scope.filterType = "e";
                    break;
                }
            case "matter":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "adjuster_full_name":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "assigned_full_name":
                {
                    $("#rdContain").prop("checked", true);
                    $scope.filterType = "c";
                    break;
                }
            case "firm_invoice_no":
                {
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;
                }
            case "claim_number":
                {
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;
                }
            case "checked_out_by_employee_name":
                {
                    $("#rdBegin").prop("checked", true);
                    $scope.filterType = "b";
                    break;
                }
        }
    }

    $scope.InvoiceFilterActualValues = function () {
        $.ajax({
            url: getinvoicesupportdataAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                companyId: localStorageService.get("userProfileData").CompanyId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phaseCode: localStorageService.get("invPhaseCode")
            },
            dataType: "json",
            async: false,
            success: function (result) {
                selectLoad(result);
            }
        });
    }

    $scope.InvoiceFilterActualValues();
    $scope.InvoiceFilterSelectedValues();
    $scope.InvoiceSearchGridOptions.autoBind = $scope.showInvGrid;

    function bindDivisionMultiSelectControl(dsDivisions) {
        let tempObj = $('#divisionitems1_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#divisionitems1_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#divisionitems1").kendoMultiSelect({
            dataTextField: "DivisionName",
            dataValueField: "DivisionId",
            value: $scope.searchSelectedValues.divisions,
            dataSource: dsDivisions,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.DivisionName#",
            headerTemplate: "<div><input type='checkbox' id='divisionHeader1'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            },
            open: function () {
                let items = this.ul.find("li");
                let selected = $("#divisionitems1").data("kendoMultiSelect").value();

                if (selected.length == items.length) {
                    $('#divisionHeader1').prop("checked", true);
                } else {
                    $('#divisionHeader1').prop("checked", false);
                }
            }
        });

        $(document).off('click', '#divisionHeader1');
        $(document).on('click', '#divisionHeader1', function () {
            if ($(this).is(':checked')) {
                $('#divisionitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#divisionitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#divisioncontainerDiv1').keydown(function (e) {
            $("#divisionHeader1").attr("checked", false);
        });
    }

    function bindDivisionOfficeMultiSelectControl(dsDivisionOffices) {
        let tempObj = $('#DivisionOfficeitems1_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#DivisionOfficeitems1_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        $("#DivisionOfficeitems1").kendoMultiSelect({
            dataTextField: "DivOfficeName",
            dataValueField: "DivOfficeId",
            dataSource: dsDivisionOffices,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            value: $scope.searchSelectedValues.divisionOffices,
            itemTemplate: "<input type='checkbox'/> #:data.DivOfficeName#",
            headerTemplate: "<div><input type='checkbox' id='DivisionOfficeHeader1'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            }
        });

        $(document).off('click', '#DivisionOfficeHeader1');
        $(document).on('click', '#DivisionOfficeHeader1', function () {
            if ($(this).is(':checked')) {
                $('#DivisionOfficeitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#DivisionOfficeitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#DivisionOfficecontainerDiv1').keydown(function (e) {
            $("#DivisionOfficeHeader1").attr("checked", false);
        });
    }

    var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };

    function getPhaseList() {
        $.ajax({
            url: getAllPhases,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                companyId: localStorageService.get("userProfileData").CompanyId,
                employeeId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.phases = result;
            }
        });
    }

    $scope.focusOnFirmGrid = function () {
        if ($($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input') > 0)) {
            $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[0]).focus();
        }
    };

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
    function bindFirmMultiSelectControl() {
        var firmsgrid = $("#firmsgrid").kendoGrid({
            loadOnDemandSettings: {
                enabled: true
            },
            dataSource: $scope.dsFirm,
            //height: 106,
            //define dataBound event handler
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
                  headerTemplate: '<input type="checkbox" id="header-chb" class="k-checkbox"><label class ="k-checkbox-label" for="header-chb" style="margin-top: -5px;"></label>',
                  template: function (dataItem) {
                      return '<input type="checkbox" id="' + dataItem.FirmId + '" class="k-checkbox"><label class ="k-checkbox-label" for="' + dataItem.FirmId + '"></label>'
                  },
                  width: 40
              },
              {
                  field: "FirmName",
                  title: "Firms"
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
            if (checkedIds[view[i].FirmId]) {
                this.tbody.find("tr[data-uid='" + view[i].uid + "']")
                  .addClass("k-state-selected")
                  .find(".k-checkbox")
                  .attr("checked", "checked");
            }
        }

        $('#firmsgrid .k-grid-content.k-auto-scrollable').removeClass('k-grid-content k-auto-scrollable');
    }

    function bindPhaseMultiSelectControl() {
        let tempObj = $('#phaseitems1_listbox');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#phaseitems1_list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }
        tempObj = $('#phaseitems1-list');
        if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
            tempObj.remove();
        }

        $("#phaseitems1").kendoMultiSelect({
            dataTextField: "Desc",
            dataValueField: "Code",
            dataSource: { data: $scope.phases, sort: { field: 'Desc', dir: 'asc' } },
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.Desc#",
            headerTemplate: "<div><input type='checkbox' id='phaseHeader1'><label> Select All</label></div>",
            autoClose: false,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            }
        });

        $('#phaseHeader1').click(function () {
            if ($(this).is(':checked')) {
                $('#phaseitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#phaseitems1_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#phasecontainerDiv1').keydown(function (e) {
            $("#phaseHeader1").attr("checked", false);
        });
    }

    function selectLoad(result) {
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

        getPhaseList();
        maxCountAssignAuditor = result.maxCountAssignAuditor;
        bindDivisionMultiSelectControl(result.Divisions);
        bindDivisionOfficeMultiSelectControl(result.DivisionOffices);
        bindFirmMultiSelectControl();
        bindPhaseMultiSelectControl();
    }


    $scope.loadInvoiceGrid = function () {
        $scope.showInvGrid = true;
        $scope.searchClicked = true;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
        RefreshInvoiceGrid();
    };

    function RefreshInvoiceGrid() {
        commonLssService.SetColumnOrderFromCriteria('InvoiceSearchGrid');
        $scope.InvoiceSearchGridOptions.dataSource.page(1);
    }

    $scope.clearFilter = function () {
        $("#filterSortFin").css("background-color", "transparent");
        if (typeof $scope.searchSelectedValues !== 'undefined') {
            $scope.searchSelectedValues.divisions = [];
            $('#divisionHeader1').prop("checked", false);
            $('#divisionitems1_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });
            $scope.searchSelectedValues.divisionOffices = [];
            $('#DivisionOfficeHeader1').prop("checked", false);
            $('#DivisionOfficeitems1_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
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

            $scope.searchSelectedValues.phaseitems = [];
            $('#phaseHeader1').prop("checked", false);
            $('#phaseitems1_listbox').find("li").each(function () {
                if ($(this).find("input").is(":checked") == true)
                    $(this).find("input").trigger("click");
            });

            $scope.searchSelectedValues.sortOrder = "";
            sortingOrderArr = [];
        }

        $('#receiptFrom').data('kendoDatePicker').value("");
        $('#receiptTo').data('kendoDatePicker').value("");
        $('#invoiceFrom').data('kendoDatePicker').value("");
        $('#invoiceTo').data('kendoDatePicker').value("");
        $('#FinalizationFrom').data('kendoDatePicker').value("");
        $('#FinalizationTo').data('kendoDatePicker').value("");

        $('#receiptFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#receiptTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#receiptTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#invoiceFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#invoiceTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#invoiceTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#FinalizationFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#FinalizationFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#FinalizationTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#FinalizationTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $("#txtDataitem")[0].value = "";

        $("#rdBegin").prop("checked", false);
        $("#rdContain").prop("checked", false);
        $("#rdExact").prop("checked", false);
        $("#txtDataitem").attr("disabled", true);

        $("#txtSortitem")[0].value = "";

        var comboSelect = $('#listDataitem').data("kendoComboBox");
        comboSelect.value([]);
        applyFilter = 1;
        $scope.showInvGrid = false;
        
    }


    function InsertInvoiceClearFilters() {
        $.ajax({
            url: insertInvoiceFilterSortValuesAPI,
            data: $scope.GetSearchData(),
            dataType: "json",
            async: false,
            success: function (result) {
            }
        });

    }

    $scope.GetSearchData = function () {
        var entryFltsDataItem = "";
        var dataItemValue = "";
        var recFromDate = "";
        var recToDate = "";
        var invFromDate = "";
        var invToDate = "";
        var finalFromDate = "";
        var finalToDate = "";
        var filtertypevalue = "";
        $scope.selectMatterId = "";
        $scope.selectDivisionId = "";
        $scope.selectFirmId = "";
        $scope.gridData.PageNumber;
        $scope.gridData.TotalRecordToFetch;
        isDefaultSearch = true;

        dataItemValue = $("#txtDataitem").val();
        dataItemValue = dataItemValue.trim();

        if ($scope.IsNumeric && dataItemValue !== null && dataItemValue !== "" &&  $("#listDataitem").val() !== "matter_id" && dataItemValue.length > 0 && dataItemValue > 2147483647) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, 'Data item value in search criteria is out of range. It cannot be greater than 2147483647');
            return false;
        }

        if ($scope.IsNumeric && $("#listDataitem").val() == "matter_id" && dataItemValue.length > 8) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, 'Length of Matter Id cannot be greater 8 digits');
            return false;
        }

        if (dataItemValue !== null && dataItemValue !== "" && dataItemValue.length > 0) isDefaultSearch = false;

        if (($scope.gridData.sort != undefined) && ($scope.gridData.sort.length != 0) && (applyFilter == 0)) {
            for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                if ($scope.GridSortData[i].key == $scope.gridData.field) {
                    $scope.value = $scope.GridSortData[i].Value;
                    break;
                }
            }
            sortingOrderArr = [{ Sequence: 1, SortOrder: $scope.gridData.direction, InvoiceKey: $scope.value, InvoiceText: $scope.gridData.field }];
        }

        var isValidDateFormat = true;
        if ($('#receiptFrom')[0].value != '') {
            recFromDate = kendo.toString($('#receiptFrom')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(recFromDate);
            isDefaultSearch = false;
        }
        if ($('#receiptTo')[0].value != '') {
            recToDate = kendo.toString($('#receiptTo')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(recToDate);
            isDefaultSearch = false;
        }
        if ($('#invoiceFrom')[0].value != '') {
            invFromDate = kendo.toString($('#invoiceFrom')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(invFromDate);
            isDefaultSearch = false;
        }
        if ($('#invoiceTo')[0].value != '') {
            invToDate = kendo.toString($('#invoiceTo')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(invToDate);
            isDefaultSearch = false;
        }
        if ($('#FinalizationFrom')[0].value != '') {
            finalFromDate = kendo.toString($('#FinalizationFrom')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(finalFromDate);
            isDefaultSearch = false;
        }
        if ($('#FinalizationTo')[0].value != '') {
            finalToDate = kendo.toString($('#FinalizationTo')[0].value, "MM/dd/yyyy");
            if (isValidDateFormat == true) isValidDateFormat = isValidDate(finalToDate);
            isDefaultSearch = false;
        }
        if (isValidDateFormat == false) {
            showLssMessage($scope.Labels.LegalSolutionsSuite, 'Invalid date format. Please enter the date in MM/DD/YYYY format.');
            return false;
        }
        if (dataItemValue !== null && dataItemValue !== "" && dataItemValue.length > 0) {
            entryFltsDataItem = $("#listDataitem").val();
            if (typeof $scope.filterType === "undefined")
                filtertypevalue = "";
            else if ($scope.filterType === null) {
                $("#rdExact").prop("checked", true);
                entryFltsDataItem = 'invoice_id';
                filtertypevalue = "e";
            }
            else
                filtertypevalue = $scope.filterType;
        }

        $scope.searchSelectedValues.divisions = $("#divisionitems1").data("kendoMultiSelect").value();
        if ($scope.searchSelectedValues.divisions.length > 0) isDefaultSearch = false;

        $scope.searchSelectedValues.divisionOffices = $("#DivisionOfficeitems1").data("kendoMultiSelect").value();
        if ($scope.searchSelectedValues.divisionOffices.length > 0) isDefaultSearch = false;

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
        $scope.searchSelectedValues.listPhases = $("#phaseitems1").data("kendoMultiSelect").value();
        if ($scope.searchSelectedValues.listPhases.length > 0) isDefaultSearch = false;

        let firms = $.map(checkedIds, function (value, index) {
            if (value == true) {
                return index;
            }
        });

        if (firms !== null && firms !== "" && firms.length > 0) isDefaultSearch = false;

        if (typeof sortingOrderArr === 'undefined' || sortingOrderArr.length < 1) {
            if (localStorageService.get("sortingOrderArr") != null && $scope.searchSelectedValues.sortOrder != "") {
                sortingOrderArr = localStorageService.get("sortingOrderArr");
            }
            else {
                sortingOrderArr = [];
            }
        }

        if (isDefaultSearch)
            $("#filterSortFin").css("background-color", "transparent");
        else
            $("#filterSortFin").attr('style', 'background-color: red !important');

        return {
            divisions: $scope.searchSelectedValues.divisions,
            divisionOffices: $scope.searchSelectedValues.divisionOffices,
            listPhases: $scope.searchSelectedValues.listPhases,

            receiptDateFrom: recFromDate,
            receiptDateTo: recToDate,
            invoiceDateFrom: invFromDate,
            invoiceDateTo: invToDate,
            FinalizationFromDate: finalFromDate,
            FinalizationToDate: finalToDate,

            dataItemFiltertype: filtertypevalue,
            strEntryFltsDataItem: entryFltsDataItem,
            DataItemValue: dataItemValue,
            firms: firms,
            sortingOrder: sortingOrderArr,
            sortClause: $scope.searchSelectedValues.sortClause,
            gridFilter: $scope.GetGridFilterData($("#InvoiceSearchGrid").data('kendoGrid').dataSource.filter()),
            startRecord: $scope.gridData.PageNumber,
            pageSize: $scope.gridData.TotalRecordToFetch
        };
    };
    //End Invoice Search Grid

    $scope.GetGridFilterData = function (data) {
        if (data) {
            var gridFilter = [];

            var outPair = { logic: data.logic, filters: [] };
            $.each(data.filters, function (field, outFilterValue) {
                if (outFilterValue['field']) {
                    var fieldName = $scope.GetGridFieldName(outFilterValue['field']);
                    let filterValue = outFilterValue['value'].toUpperCase();
                    if (fieldName.indexOf("_dt") > 0 || fieldName.indexOf("_DT") > 0) {
                        filterValue = kendo.toString(outFilterValue['value'], "d");
                    }
                    outPair.filters.push({ field: fieldName, operators: outFilterValue['operator'], value: filterValue })
                } else {
                    var inPair = { logic: outFilterValue['logic'], filters: [] };
                    $.each(outFilterValue['filters'], function (field, inFilterValue) {
                        var fieldName = $scope.GetGridFieldName(inFilterValue['field']);
                        inPair.filters.push({ field: fieldName, operators: inFilterValue['operator'], value: inFilterValue['value'] })
                    });
                    gridFilter.push(inPair);
                }
            });
            gridFilter.push(outPair);
            return gridFilter;
        }
        return null;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'ReceivedDate':
                return 'receipt_dt';
            case 'OriginalAmount':
                return 'original_amt';
            case 'MatterName':
                return 'matter';
            case 'MatterID':
                return 'matter_id';
            case 'Firm':
                return 'firm';
            case 'InvoiceID':
                return 'invoice_id';
            case 'ClaimNumber':
                return 'claim_number';
            case 'FirmInvoiceNumber':
                return 'firm_invoice_no';
            case 'PhaseCd':
                return 'milestone';
            case 'InvoiceDate':
                return 'invoice_dt';
            case 'CheckNumber':
                return 'check_number';
            case 'PaymentDate':
                return 'payment_dt';
            case 'Currency':
                return 'currency_cd';
            case 'RecommendedPayment':
                return 'Final_Amt';
        }
    };

    $scope.GridSortData = [
               {
                   key: "OriginalAmount", Value: "original_amt"
               },
               {
                   key: "PaymentDate", Value: "payment_dt"
               },
               {
                   key: "CheckNumber", Value: "check_number"
               },
               {
                   key: "FirmInvoiceNumber", Value: "firm_invoice_no"
               },
               {
                   key: "Division", Value: "Division"
               },
               {
                   key: "InvoiceID", Value: "invoice_id"
               },
               {
                   key: "InvoiceDate", Value: "invoice_date"
               },
               {
                   key: "Firm", Value: "Firm"
               },
               {
                   key: "TotLineItems", Value: "total_line_items"
               },
               {
                   key: "MatterName", Value: "matter"
               },
               {
                   key: "AdjFullName", Value: "adjuster_full_name"
               },
               {
                   key: "ReceivedDate", Value: "receipt_date"
               },
               {
                   key: "LineBussCode", Value: "line_of_business_cd"
               },
               {
                   key: "MatterID", Value: "matter_id"
               },
               {
                   key: "ClaimNumber", Value: "claim_number"
               },
               {
                   key: "PhaseCd", Value: "Phase_Cd"
               },
               {
                   key: "NoDays", Value: "no_days"
               },
               {
                   key: "Currency", Value: "currency_cd"
               },
               {
                   key: "MStatus", Value: "MStatus"
               },
               {
                   key: "CheckedOutName", Value: "CheckedOutName"
               },
               {
                   key: "RecommendedPayment", Value: "Final_Amt"
               }

    ];

    //view invoice
    $scope.ViewInvoiceData = function (data) {
        $scope.ShowInvoiceDataDiv = true;
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;
        $("#regTitle").html(data);
        $('#regTitle').blur();
        $("#regTitle").focus();
        $("#currentObject").addClass("container-fluid k-widget");
    };
    //end view invoice

    // Copy the selected text from View Invoice to Clipboard (All browsers supported)
    $scope.copyIt = function () {
        var text = "";
        if (window.getSelection) {
            if (window.getSelection().toString() == '')
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.CopyMsg);
            else
                text = window.getSelection().toString();
        } else if (document.selection && document.selection.type !== "Control") {
            text = document.selection.createRange().text;
        }
        if (text !== '') {
            var textArea = document.createElement("textarea");
            textArea.style.position = 'fixed';
            textArea.style.top = 0;
            textArea.style.left = 0;
            textArea.style.width = '2em';
            textArea.style.height = '2em';
            textArea.style.padding = 0;
            textArea.style.border = 'none';
            textArea.style.outline = 'none';
            textArea.style.boxShadow = 'none';
            textArea.style.background = 'transparent';
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();

            try {
                document.execCommand('copy');
            } catch (err) {
                console.log('Oops, unable to copy');
            }

            document.body.removeChild(textArea);
        } else {
            alert("Select the text you wish to copy");
        }
    };

    //Close View Invoice
    $scope.closeIt = function () {
        $scope.ShowInvoiceDataDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
    };

    $scope.OnLoadDocumentsGrid = function () {
        $scope.DocumentGridSource.read();
        $scope.ShowDocumentGridDiv = true;
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;

    };

    //Close Report
    $scope.closeReport = function () {
        $('#InvoiceSearchGrid').data('kendoGrid').refresh();
        $('#ReportBody').find('#emailText').val("");
        $scope.ShowReportDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
    };

    $scope.PrintReport = function () {
        var divContents = $("#ReportContent").html();
        var printWindow = window.open('', '', 'height=1000,width=800');
        printWindow.document.write('<html><head><title>DIV Contents</title>');
        printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
        printWindow.document.write(divContents);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    function loadReportButtons(e) {
        if (e.data == undefined) {
            e.data = e.sender.dataItem(e.masterRow)
        }
        var phase = e.data.PhaseCd;
        if (e.data.Milestone == "FIN" || e.data.Milestone == "APL") {
            if (e.data.NonPanelDivInd === 'Y')
                phase = "FAR";
            else if (e.data.NonPanelDivInd !== 'Y')
                phase = "RECAP";
        }

        var maindiv = "";
        invoiceSearchInfo = e.data;
        var isfirm;

        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
            isfirm = false;
        }
        else {
            isfirm = true;
        }

        var maindiv = $scope.GetReportLinks(phase, isfirm, e.data.InvoiceID, e.data.NotInd);
        $("<div/>" + "<div>" + maindiv + "</div>").appendTo(e.detailCell);
    };


    $scope.GetReportLinks = function (invoicePhase, isfirm, invoiceId, notInd) {
        var mainDiv = "";
        switch (invoicePhase) {
            case 'FAR':
                mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"FAR_button\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";

                break;
            case 'RECAP':
                mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                break;
            case 'IRE':
            case 'RAP':
                mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                var RepVersions = GetReconsiderationVersions(invoiceId);
                if (!isfirm) {
                    if (RepVersions.length > 0) {
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recon_button\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    }
                    else {
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    }
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                }
                else {
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";

                }
                break;
            case 'RCO':
                mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn'  style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                var non_panel_div_Ind;
                var count_fa_docs;

                $.ajax({
                    url: CheckNonPanelDivIndAPI,
                    data: {
                        envId: profileData.EnvId,
                        InvoiceId: invoiceId,
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        non_panel_div_Ind = result;
                    }
                });

                if (non_panel_div_Ind == 'Y') {
                    $.ajax({
                        url: CheckFADocForMatterAPI,
                        data: {
                            envId: profileData.EnvId,
                            InvoiceId: invoiceId,
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            count_fa_docs = result;
                        }
                    });

                    if (count_fa_docs > 0)
                        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"FAR_button\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                }
                else {
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";

                }
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Recap_button\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;'  onclick='xSys_HandleDirectActions(\"Recon_button\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";

                if (!isfirm) {
                    mainDiv += "<a href='' class='btn'  style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                }
                else {
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                }
                break;

            default:
                if (!isfirm)
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Preliminary_button\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";
                else
                    mainDiv += "<a href='' disabled='disabled' style='font-size: 11px; padding: 1px 0px;' class='btn'  onclick='xSys_HandleDirectActions(\"Preliminary_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnPreliminary + "<a/></br>";

                if (notInd == 'Y')
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"Notification_button\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                else
                    mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Notification_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnNotification + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"FAR_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnFAR + "<a/></br>";
                mainDiv += "<a href='' class='btn'  style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recap_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecap + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"RecapWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnRecapWNotes + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"Recon_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsideration + "<a/></br>";
                mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' disabled='disabled' onclick='xSys_HandleDirectActions(\"ReconWnotes_button\",\"disabled\"); return false;'>" + $scope.Labels.BtnReconsiderationWNotes + "<a/></br>";
                break;
        }
        mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"OriginalInvoice\"); return false;'>" + $scope.Labels.btnOrgInv + "<a/></br>";
        
        if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
            mainDiv += "<a href='' class='btn' style='font-size: 11px; padding: 1px 0px;' onclick='xSys_HandleDirectActions(\"InvoiceLineItems\"); return false;'>" + $scope.Labels.btnInvLineItems + "<a/></br>";
        }

        return mainDiv;
    }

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
                $scope.MinRecDate = result.MinRecDate;
                $scope.MaxRecDate = result.MaxRecDate;
                $scope.MinFinDate = result.MinFinDate;
                $scope.MaxFinDate = result.MaxFinDate;
                $scope.MinInvDate = result.MinInvDate;
                $scope.MaxInvDate = result.MaxInvDate;
            }
        });
    }


    $scope.onSelectExpenseReceipt = function () {
        var grid = $("#InvoiceSearchGrid").data("kendoGrid");
        var selectedRow = grid.dataItem(grid.select());
        var invoiceId = selectedRow.InvoiceID;
        var IsDocumentAttached = $scope.CheckDocumentAttached(invoiceId);
        if (IsDocumentAttached == 'Y') {
            $scope.disableDocumentButton = false;
            $("#btnDocuments").css("opacity", "1");
        }
        else {
            $scope.disableDocumentButton = true;
            $("#btnDocuments").css("opacity", "0.5");
        }
        DocInvoiceId = invoiceId;
    };

    $scope.CheckDocumentAttached = function (invoiceId) {
        var IsDocumentAttached;
        //Check Expense Receipt attached for invoice
        $.ajax({
            url: CheckDocumentAttachedAPI,
            data: {
                iEnvId: profileData.EnvId,
                iInvoiceId: invoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsDocumentAttached = result;

            },
            fail: function (result) {

            }

        });
        //// End Check Expense Receipt attached for invoice
        return IsDocumentAttached;
    };

    $scope.CheckExpenseReceiptAttached = function (invoiceId) {
        var IsDocumentAttached;
        //Check Expense Receipt attached for invoice
        $.ajax({
            url: CheckforReceiptAttachedAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: invoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsDocumentAttached = result;
            },
            fail: function (result) {
            }
        });
        //// End Check Expense Receipt attached for invoice
        return IsDocumentAttached;
    };

    $scope.ShowLineItemGrid = function () {
        $scope.InvoiceLIGridOptions.dataSource.read();
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;
        $scope.ShowLineItemDetailsDiv = true;
    };

    $scope.CancelLineItemGrid = function () {
        $scope.ShowLineItemDetailsDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
    };

    $scope.CancelDocumentGrid = function () {
        $scope.ShowDocumentGridDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;
    };

    $scope.ShowReportGrid = function () {
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;
        $scope.ShowReportDiv = true;
    };

    $scope.ShowReconVersion = function () {
        $scope.ShowInvoiceSearchTitle = false;
        $scope.ShowInvoiceSearchDiv = false;
        $scope.ShowReconVersionDiv = true;
    };

    $scope.OnLoadReconReportWithVersion = function () {
        var separator = "|";
        var ReportContent = buildRecapLetterPageForRco(ReconPhase, ReconInvoiceId);
        if (ReportContent != null) {
            var returnArray = ReportContent.split(separator);
            AssignReportContent(returnArray, $scope);
        }

        $scope.ShowReconVersionDiv = false;
        $scope.ShowReportDiv = true;
    };

    $scope.OnCancelReconVersion = function () {
        $scope.ShowReconVersionDiv = false;
        $scope.ShowInvoiceSearchTitle = true;
        $scope.ShowInvoiceSearchDiv = true;

    };

    var BCCAddr = "";

    $scope.SendEmailMatterSummaryReport = function () {
        var IsReceiptAttached;
        var PdfIndicator;
        var EmailText = $scope.emailObject.MailNotes;//LSS-11958
        if (typeof EmailText === 'undefined') {
            EmailText = "";
        }
        if ($scope.emailObject.Flags.IsReceiptsExists == true)
            IsReceiptAttached = "Y";
        else
            IsReceiptAttached = "N";

        //GET PDF INDICATOR
        $.ajax({
            url: PdfIndicatorAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: ReportInvoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                PdfIndicator = result;
            }
        });

        if (reportType == "Recap_button") {
            ///Get Attachement Email File 
            $.ajax({
                url: GetRecapFileLocationAPI,
                data: {
                    EnvId: profileData.EnvId,
                    InvoiceId: ReportInvoiceId,
                    EmailPath: invoiceReportEmailUrl,
                    FromName: profileData.FirstName,
                    ContentType: PdfIndicator,
                    EmployeeId: profileData.EmployeeId,
                    addinfo: "",
                    scalledBy: $scope.sCalledBy,
                    flag: ""
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportAttachment = result;
                }
            });
        }

        if (reportType == "RecapWnotes_button") {
            $.ajax({
                url: GetRecapWnotesFileLocationAPI,
                data: {
                    EnvId: profileData.EnvId,
                    InvoiceId: ReportInvoiceId,
                    EmailPath: invoiceReportEmailUrl,
                    FromName: profileData.FirstName,
                    ContentType: PdfIndicator,
                    EmployeeId: profileData.EmployeeId,
                    scalledBy: $scope.sCalledBy
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    ReportAttachment = result;
                }
            });
        }

        var ReportHeader = $("#ReportHeader")[0];
        var mailFrom = "";
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;
        var sendemail = $.ajax({
            url: SendmailForMatterSummaryDocumentReportAPI,
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                ToAddress: $scope.emailObject.MailTo,
                FromAddress: localStorageService.get("userProfileData").UserEmail,
                CCAddress: $scope.emailObject.MailCC,
                BCCAddress: $scope.emailObject.MailBCC,
                Subject: $scope.emailObject.Subject,
                EmailBody: EmailText,
                FileAttachment: ReportAttachment,
                Environment: localStorageService.get("userProfileData").EnvId,
                FromUser: ReportAttachment,
                DocumentType: "",
                DocumentText: "",
                DocumentName: "",
                DocumentFileName: "",
                DocumentDescription: "",
                Keyword: "",
                MatterId: "",
                EmployeeId: "",
                DateCreated: "",
                AuthoredBy: "",
                InvoiceId: ReportInvoiceId,
                ContentType: PdfIndicator,
                AttchedReceipt: $('#IncludeReceipts').is(':checked') == false ? "N" : IsReceiptAttached,//LSS-12508 after uncheck in recap letter receipt should not get attach in mail.
                LetterType: LetterType
            }),
            dataType: "json",
            async: false,
            success: function (result) {
                showLssNotification('', $scope.Labels.ReportEmailSuccessMsg, 'success');
                $scope.ShowReportDiv = false;
                $scope.ShowInvoiceSearchTitle = true;
                $scope.ShowInvoiceSearchDiv = true;
               $scope.emailObject.MailBCC = "";  // LSS-9408
                var grid = $('#InvoiceSearchGrid').data('kendoGrid');
                grid.refresh();
            },
         error: function (result) {
               $scope.emailObject.MailBCC = "";  // LSS-9408
                  //LSS-6025 - Error handled at central error handler in LSSCommon.js and alert showed from there
                if (result.responseText.indexOf('Invalid domain for email address') == 0) {
                    $scope.ShowReportDiv = false;
                    $scope.ShowInvoiceSearchTitle = true;
                    $scope.ShowInvoiceSearchDiv = true;
                    var grid = $('#InvoiceSearchGrid').data('kendoGrid');
                    grid.refresh();
                }
            }
        });
    };

    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
    };

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
    };

}]);

//Invoice Search - View Invoice
function ViewInvoice(invoiceId) {
    if (invoiceId != null) {
        var InvoiceData = $.ajax({
            url: GetMatterInvoiceDataAPI,
            data: {
                iEnvId: profileData.EnvId,
                iInvoiceId: invoiceId
            },
            dataType: "json",
            async: false,
        });

        var scope = angular.element(document.getElementById("InvoiceSearchMainDiv")).scope();
        scope.$apply(function () {
            scope.ViewInvoiceData(InvoiceData.responseJSON);
            scope.ViewInvoiceID = invoiceId;
        });
    }
    return false;
};


//Download Expense Receipt file.
function DownloadFile(Version, DocmanId) {
    //$http is anugaljs function but using in outside the scope. So by adding this line , we can use $http outside the angularjs scope.
    var $http = angular.element('html').injector().get('$http');

    $http({
        method: 'GET',
        cache: false,
        url: "" + RetriveDocumentFileAPI + "?iEnvId=" + profileData.EnvId + "&Docman_ID=" + DocmanId + "&Version_Num=" + Version,
        responseType: 'arraybuffer',
        headers: {
            'Content-Type': 'application/json; charset=utf-8'
        }
    }).success(function (data, status, headers) {
        var octetStreamMime = 'application/octet-stream';
        var success = false;
        // Get the headers
        headers = headers();
        var info = headers['content-type'].split("|");
        info[0].replace(/^^/g, ' ');
        var filename = info[0] || 'download.bin';
        var contentType = info[1] || octetStreamMime;

        try {
            console.log(filename);
            // Try using msSaveBlob if supported
            console.log("Trying saveBlob method ...");
            var blob = new Blob([data], {
                type: contentType
            });
            if (navigator.msSaveOrOpenBlob)
                navigator.msSaveOrOpenBlob(blob, filename);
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
            var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
            if (urlCreator) {
                // Try to use a download link
                var link = document.createElement('a');
                if ('download' in link) {
                    try {
                        console.log("Trying download link method with simulated click ...");
                        var blob = new Blob([data], {
                            type: contentType
                        });
                        var url = urlCreator.createObjectURL(blob);
                        link.setAttribute('href', url);
                        link.setAttribute("download", filename);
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
                    try {
                        console.log("Trying download link method with window.location ...");
                        var blob = new Blob([data], {
                            type: octetStreamMime
                        });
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
            console.log("No methods worked for saving the arraybuffer, using last resort window.open");
            window.open(httpPath, '_blank', '');
        }
    }).error(function (data, status) {
        console.log("Request failed with status: " + status);
    });
    return false;
}

var reportType = "";
function xSys_HandleDirectActions(aButton, aDisabled) {
    if (aDisabled == 'disabled')
        return false;
    reportType = aButton;
    var scope = angular.element(document.getElementById("InvoiceSearchMainDiv")).scope();
    var ReportContent;
    var prof = profileData;
    var aInvoice = invoiceSearchInfo.InvoiceID;
    ReportInvoiceId = invoiceSearchInfo.InvoiceID;

    if (aButton == "InvoiceLineItems") {
        localStorageService.add("selectedinvoices", aInvoice);
        scope.$apply(function () {
            scope.ShowLineItemGrid();
        });
    }
    else if (aButton == "OriginalInvoice") {
        localStorageService.add("selectedinvoices", aInvoice);
          ViewInvoice(aInvoice);
    }
    else {
        var phase = invoiceSearchInfo.PhaseCd;
        var Isfirm = true;
        var separator = "|";

        if (aButton == "Recap_button" || aButton == "RecapWnotes_button") {
            LetterType = "RP";
        } else if (phase == "APL") {
            LetterType = "RA";
        } else if (aButton == "Notification_button") {
            LetterType = "NL";
        } else {
            LetterType = "";
        }

        var scope = angular.element(document.getElementById("InvoiceSearchMainDiv")).scope();
        scope.ReportName = aButton;
        if (aButton == "Recap_button" || aButton == "RecapWnotes_button") {
            var IsDocumentAttached = scope.CheckExpenseReceiptAttached(aInvoice);
            if (IsDocumentAttached == 'Y') {
                scope.emailObject.Flags.IsReceiptsExists = true;
                scope.emailObject.Flags.ShowIncludeReceipts = true;

            }
            else {
                scope.emailObject.Flags.IsReceiptsExists = false;
                scope.emailObject.Flags.ShowIncludeReceipts = false;
            }
            if (scope.$root.$$phase != '$apply' && scope.$root.$$phase != '$digest') {
                scope.$apply();
            }

        }

        switch (aButton) {

            case "Recap_button":

                $.ajax({
                    url: BuildInvoiceRecapLetterAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        invoiceId: aInvoice,
                        firstname: profileData.FirstName,
                        lastname: profileData.LastName,
                        phoneno: "",
                        phase: "Subsequent",
                        notes: "",
                        versionno: "",
                        Url: invoiceReportEmailUrl,
                        EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                        additionalInfo: "",
                        flag: "1"
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        ReportContent = result;
                        scope.sCalledBy = "Subsequent";
                    }
                });

                break;

            case 'Preliminary_button':
                separator = "~";
                var MatterInfo = invoiceSearchInfo.Division + "~" + invoiceSearchInfo.DivisionOffice + "~" + invoiceSearchInfo.Firm + "~" + (invoiceSearchInfo.InvoiceDate).toDateString() + "~" + invoiceSearchInfo.MatterName + "/" + invoiceSearchInfo.MatterID + "~" + invoiceSearchInfo.ClaimNumber + "~" + invoiceSearchInfo.ClaimRepName + "~" + invoiceSearchInfo.InvoiceID;
                IspreliminaryReport = true;
                $.ajax({
                    url: BuildPreliminaryReport,
                    data: {
                        iEnvId: profileData.EnvId,
                        invoiceId: aInvoice,
                        matterinfo: MatterInfo,
                        firstname: profileData.FirstName,
                        lastname: profileData.LastName,
                        phase: "Notes",
                        Url: invoiceReportEmailUrl
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        ReportContent = result;
                    }
                });
                break;
            case "RecapWnotes_button":
                $.ajax({
                    url: BuildInvoiceRecapLetterAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        invoiceId: aInvoice,
                        firstname: profileData.FirstName,
                        lastname: profileData.LastName,
                        phoneno: "",
                        phase: "Subsequent",
                        notes: "Notes",
                        versionno: "",
                        Url: invoiceReportEmailUrl,
                        EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                        additionalInfo: "",
                        flag: "1"
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        ReportContent = result;
                        scope.sCalledBy = "Subsequent";
                    }
                });
                break;

            case "Recon_button":
            case "ReconWnotes_button":
                if (aButton == "Recon_button")
                    scope.ReconWithNotes = false;
                else if (aButton == "ReconWnotes_button")
                    scope.ReconWithNotes = true;

                if (phase == 'IRE' || phase == 'RAP')
                    ReportContent = buildRecapLetterPageForRcoWithVersion("IRE", aInvoice);
                else if (phase == 'RCO')
                    ReportContent = buildRecapLetterPageForRcoWithVersion("RCO", aInvoice);
                break;
            case "Notification_button":
                $.ajax({
                    url: BuildNotificationLetterPageAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        invoiceId: aInvoice,
                        Url: invoiceReportEmailUrl
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        ReportContent = result;
                    }
                });
                break;
        }
        if ((aButton == 'Recon_button' || aButton == 'ReconWnotes_button') && (ReconVersions.length > 1)) {

            scope.$apply(function () {
                scope.ShowReconVersion();
            });
        }
        else {
            if (ReportContent != null) {
                var returnArray = ReportContent.split(separator);
                AssignReportContent(returnArray, scope);
            }

            scope.$apply(function () {
                scope.ShowReportGrid();
            });

        }
        return false;
    }
}

function AssignReportContent(returnArray, scope) {
    ReportAttachment = "";
    if (returnArray[0] != "OK")
        aLetterError = returnArray;
    else {
        if (returnArray.length === 5) {
            $("#ReportContent").html(returnArray[1]);
            scope.emailObject.MailTo = returnArray[2].toString();
            scope.emailObject.MailCC = returnArray[3].toString();
            scope.emailObject.Subject = returnArray[4].toString();
        } else {
            $("#ReportContent").html(returnArray[1]);
            scope.emailObject.MailTo = returnArray[2].toString();
            ReportAttachment = returnArray[3];
            if (returnArray.length > 4) {
                scope.emailObject.MailCC = returnArray[4].toString();
                scope.emailObject.Subject = returnArray[5].toString();
            }
        }
        if (scope.ReportName == "Recap_button" || scope.ReportName == "RecapWnotes_button" || scope.ReportName == 'Recon_button' || scope.ReportName == 'ReconWnotes_button') {
            scope.emailObject.MailTo = "";
            scope.emailObject.MailCC = "";
        }
        scope.emailObject.directiveFunction(); //Call Directive function to initialize CC BCC Box.
    }
    if (IspreliminaryReport == true) {
        scope.emailObject.Subject = invoiceSearchInfo.MatterName + " - " + invoiceSearchInfo.ClaimNumber + " - " + invoiceSearchInfo.FirmInvoiceNumber;
        scope.emailObject.MailCC = "";
        IspreliminaryReport = false;
    }
}

function GetReconsiderationVersions(InvoiceId) {

    var Versions;
    $.ajax({
        url: GetReconVersionsAPI,
        data: {
            envId: profileData.EnvId,
            InvoiceId: InvoiceId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            Versions = result;
        }
    });

    return Versions;

}

function GetRecapLetterPageData(aPhase, aInvoice) {
    var version = -1;
    var scope = angular.element(document.getElementById("InvoiceSearchMainDiv")).scope();
    if (ReconVersions.length > 0) {
        version = scope.RconVersions;
    }
    $.ajax({
        url: BuildInvoiceRecapLetterRcoAPI,
        data: {
            iEnvId: profileData.EnvId,
            invoiceId: aInvoice,
            firstname: profileData.FirstName,
            lastname: profileData.LastName,
            phoneno: "",
            phase: aPhase,
            notes: scope.ReconWithNotes == true ? "InternalNotes" : "",
            versionno: version,
            Url: invoiceReportEmailUrl,
            EmployeeId: localStorageService.get("userProfileData").EmployeeId,
            Letterheading: "RCO",
            frmInvPhaseHome: "",
            calledBy: 'Subsequent'
        },
        dataType: "json",
        async: false,
        success: function (result) {
            ReportContent = result;
        }
    });
    return ReportContent;
}

function buildRecapLetterPageForRcoWithVersion(aPhase, aInvoice) {
    var scope = angular.element(document.getElementById("InvoiceSearchMainDiv")).scope();
    ReconVersions = GetReconsiderationVersions(aInvoice);

    if (ReconVersions.length > 1) {
        scope.RconVersionList = ReconVersions;
        ReconInvoiceId = aInvoice;
        ReconPhase = aPhase;
    }
    else {
        return buildRecapLetterPageForRco(aPhase, aInvoice);
    }
}

function buildRecapLetterPageForRco(aPhase, aInvoice) {

    return GetRecapLetterPageData(aPhase, aInvoice);
}
