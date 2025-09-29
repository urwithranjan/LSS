lssMvcApp.controllerProvider.register("ThirdPartyExpenseCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', '$route', '$templateCache', function ($scope, $controller, $parse, $http, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Third Party Expense");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmThirdPartyExpense) != 'undefined')
            confirmLeavePage(event, $scope.frmThirdPartyExpense.$dirty, commonLssService.getTarget())
    });
    SetFocus('VendorComboBox', 500, 2);
    $scope.showInvoiceGrid = false;
    $scope.showMessage = true;
    $scope.showAddExpense = false;
    $scope.sowSearchTextError = false;
    $scope.expandedRow = null;
    $scope.CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.UserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    var panelBar = $("#panelbar").kendoPanelBar().data("kendoPanelBar");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.RequiredFields = GetScreenRequiredFieldsLabels("ThirdPartyExpense");
    $scope.PopupIndicator = "POPUP";
    $scope.isGroupingShowed = false;
    var isFindClicked = false;

    //Vendor Datasources used for comboBoxes in the Filter div
    $scope.SearchVendorDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSearchOptionsAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        sParamType: "V"
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "Id": "0", "DisplayName": "All" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Status Datasources used for comboBoxes in the Filter div
    $scope.SearchStatusDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getSearchOptionsAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        sParamType: "S"
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "Id": "0", "DisplayName": "All" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    var isKeyPressed = {
        'Alt': false,
        's': false,
        'c': false,
    };

    document.onkeydown = (keyDownEvent) => {
        isKeyPressed[keyDownEvent.key] = true;
        if (isKeyPressed["Alt"] && isKeyPressed["s"]) {
            $scope.loadInvoiceGrid();
            isKeyPressed["Alt"] = false;
            isKeyPressed["s"] = false;
        }
        if (isKeyPressed["Alt"] && isKeyPressed["c"]) {
            $scope.clearFilter();
            isKeyPressed["Alt"] = false;
            isKeyPressed["c"] = false;
        }
    };

    $scope.loadInvoiceGrid = function (matterId) {
        //todo: clear search criteria from local storage
        if (localStorageService.get("TPE_VendorId") !== null)
            localStorageService.remove("TPE_VendorId");
        if (localStorageService.get("TPE_VendorText") !== null)
            localStorageService.remove("TPE_VendorText");
        if (localStorageService.get("TPE_StatusId") !== null)
            localStorageService.remove("TPE_StatusId");
        if (localStorageService.get("TPE_SearchByType") !== null)
            localStorageService.remove("TPE_SearchByType");
        if (localStorageService.get("TPE_SearchText") !== null)
            localStorageService.remove("TPE_SearchText");
        if (localStorageService.get("TPE_FromDate") !== null)
            localStorageService.remove("TPE_FromDate");
        if (localStorageService.get("TPE_ToDate") !== null)
            localStorageService.remove("TPE_ToDate");

        if (matterId == "") {
            if (TPEValidator.validate()) {
                isFindClicked = true;
                $scope.showInvoiceGrid = true;
                $scope.showMessage = false;
                $scope.showAddExpense = false;

                $scope.InvoiceGridOptions.dataSource.page(1);
                var panelbar = $("#panelbar").data("kendoPanelBar");
                panelbar.collapse($("li", panelbar.element));
            }
            else {
                $scope.showInvoiceGrid = false;
                $scope.showMessage = true;
            }
        }
        else {
            $scope.showInvoiceGrid = true;
            $scope.showMessage = false;
            $scope.showAddExpense = false;

            $scope.InvoiceGridOptions.dataSource.page(1);
            var panelbar = $("#panelbar").data("kendoPanelBar");
            panelbar.collapse($("li", panelbar.element));
        }
    }

    var TPEValidator = $("#myTPEWindow").kendoValidator({
        rules: {
            customRule1: function (input) {
                var isValid = true;
                var searchByTypeval = $('#SearchByComboBox').data("kendoComboBox").value();
                var searchTextval = $("#SearchText").val();
                if (input.is("[name=SearchText]")) {
                    if (searchByTypeval == "1") {
                        if (typeof searchTextval == null || searchTextval == "") {
                            matterId = 0;
                        }
                        else
                            if (isNaN(searchTextval) && angular.isNumber(+searchTextval)) isValid = false;
                    }
                }
                return isValid
            },
            customRule2: function (input) {
                var isValid = true;
                var searchByTypeval = $('#SearchByComboBox').data("kendoComboBox").value();
                var searchTextval = $("#SearchText").val();
                if (input.is("[name=SearchText]")) {
                    if (searchByTypeval == "4") {
                        if (typeof searchTextval == null || searchTextval == "") {
                            expenseId = 0;
                        }
                        else
                            if (isNaN(searchTextval) && angular.isNumber(+searchTextval)) isValid = false;
                    }
                }
                return isValid
            }
        },
        messages: {
            customRule1: $scope.Labels.MatterIdValidMsg,
            customRule2: $scope.Labels.ExpenseIdValidMsg,
        }
    }).data("kendoValidator");

    $scope.tpeFromOptions = {
        change: function () {
            $scope.fromDateChange();
        }
    };

    $scope.tpeToOptions = {
        change: function () {
            $scope.toDateChange();
        }
    };

    $scope.fromDateChange = function () {
        var from = $('#FromDate').data('kendoDatePicker');
        var to = $('#ToDate').data('kendoDatePicker');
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

    $scope.toDateChange = function () {
        var from = $('#FromDate').data('kendoDatePicker');
        var to = $('#ToDate').data('kendoDatePicker');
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

    $scope.clearFilter = function () {
        $('#FromDate').data('kendoDatePicker').value("");
        $('#ToDate').data('kendoDatePicker').value("");

        $('#FromDate').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#FromDate').data('kendoDatePicker').max(new Date(2099, 12, 31));
        $('#ToDate').data('kendoDatePicker').min(new Date(1900, 02, 01));
        $('#ToDate').data('kendoDatePicker').max(new Date(2099, 12, 31));

        $('#VendorComboBox').data("kendoComboBox").value(null);
        $('#StatusComboBox').data("kendoComboBox").value(null);
        $('#SearchByComboBox').data("kendoComboBox").value("");
        $("#SearchText").val(null);
        TPEValidator.validate();
    }

    $scope.GetGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "VendorName":
                        gridsortColumn = "vendor" + " " + data[0].dir;
                        break;
                    case "MatterId":
                        gridsortColumn = "matter_id" + " " + data[0].dir;
                        break;
                    case "MatterName":
                        gridsortColumn = "matter_name" + " " + data[0].dir;
                        break;
                    case "ClaimNumber":
                        gridsortColumn = "claim_number" + " " + data[0].dir;
                        break;
                    case "InvoiceDate":
                        gridsortColumn = "invoice_date" + " " + data[0].dir;
                        break;
                    case "InvoiceAmount":
                        gridsortColumn = "amount" + " " + data[0].dir;
                        break;
                    case "ExpenseId":
                        gridsortColumn = "ExpenseId" + " " + data[0].dir;
                        break;
                    case "VendorInvoiceNumber":
                        gridsortColumn = "vendor_invoice_number" + " " + data[0].dir;
                        break;
                    case "Status":
                        gridsortColumn = "status" + " " + data[0].dir;
                        break;
                    case "ApprovedBy":
                        gridsortColumn = "ApprovedBy" + " " + data[0].dir;
                        break;
                    case "Description":
                        gridsortColumn = "descr" + " " + data[0].dir;
                        break;
                    case "DuplicateInd":
                        gridsortColumn = "duplicate_ind" + " " + data[0].dir;
                        break;
                    case "CheckNumber":
                        gridsortColumn = "check_number" + " " + data[0].dir;
                        break;
                    case "PaymentDt":
                        gridsortColumn = "payment_dt" + " " + data[0].dir;
                        break;
                    case "CurrencyCd":
                        gridsortColumn = "currency_cd" + " " + data[0].dir;
                        break;
                    case "ClaimRep":
                        gridsortColumn = "ClaimRep" + " " + data[0].dir;
                        break;
                }
            }
            else {
                gridsortColumn = "";
            }
        }
        else {
            gridsortColumn = "";
        }
        return gridsortColumn;
    };

    $scope.takeSearchData = function () {
        var vendorId = $('#VendorComboBox').data("kendoComboBox").value();
        var vendorText = $('#VendorComboBox').data("kendoComboBox").text();
        var statusId = $('#StatusComboBox').data("kendoComboBox").value();
        var searchByType = $('#SearchByComboBox').data("kendoComboBox").value();
        var searchText = $("#SearchText").val();
        var FromDate = $("#FromDate").val();
        var ToDate = $("#ToDate").val();

        if (localStorageService.get("TPE_VendorId") !== null) {
            vendorId = localStorageService.get("TPE_VendorId");
            $('#VendorComboBox').data("kendoComboBox").value(vendorId);
        }
        else
            localStorageService.add("TPE_VendorId", vendorId);

        if (localStorageService.get("TPE_VendorText") !== null) {
            vendorText = localStorageService.get("TPE_VendorText");
        }
        else
            localStorageService.add("TPE_VendorText", vendorText);

        if (localStorageService.get("TPE_StatusId") !== null) {
            statusId = localStorageService.get("TPE_StatusId");
            $('#StatusComboBox').data("kendoComboBox").value(statusId);
        }
        else
            localStorageService.add("TPE_StatusId", statusId);

        if (localStorageService.get("TPE_SearchByType") !== null) {
            searchByType = localStorageService.get("TPE_SearchByType");
            $('#SearchByComboBox').data("kendoComboBox").value(searchByType);
        }
        else
            localStorageService.add("TPE_SearchByType", searchByType);

        if (localStorageService.get("TPE_SearchText") !== null) {
            searchText = localStorageService.get("TPE_SearchText");
            $("#SearchText").val(searchText);
        }
        else
            localStorageService.add("TPE_SearchText", searchText);

        if (localStorageService.get("TPE_FromDate") !== null) {
            FromDate = localStorageService.get("TPE_FromDate");
            $("#FromDate").val(FromDate);
        }
        else
            localStorageService.add("TPE_FromDate", FromDate);

        if (localStorageService.get("TPE_ToDate") !== null) {
            ToDate = localStorageService.get("TPE_ToDate");
            $("#ToDate").val(ToDate);
        }
        else
            localStorageService.add("TPE_ToDate", ToDate);

        var matterId = 0;
        var matterName = "";
        var claimNumber = "";
        var expenseId = 0;
        var VenInvoiceNo = "";

        if (typeof vendorId === 'undefined' || vendorId === '' || vendorId === '0' || vendorText === '')
            vendorId = 0;
        if (typeof statusId === 'undefined' || statusId === '' || statusId === '0')
            statusId = 0;

        if (typeof searchText === 'undefined' || searchText === "") searchText = ""; else searchText = searchText;

        if (searchByType == "1")
        { if (searchText == null || searchText == "") matterId = 0; else matterId = searchText; }
        else if (searchByType == "2")
        { if (searchText == null || searchText == "") matterName = ""; else matterName = "%" + EscapeSpecialChars(searchText) + "%"; }
        else if (searchByType == "3")
        { if (searchText == null || searchText == "") claimNumber = ""; else claimNumber = searchText; }
        else if (searchByType == "4")
        { if (searchText == null || searchText == "") expenseId = 0; else expenseId = searchText; }
        else
        { if (searchText == null || searchText == "") VenInvoiceNo = ""; else VenInvoiceNo = searchText; }

        var TPMatterid = localStorageService.get("TPMatterid");
        if (TPMatterid != null) {
            matterId = TPMatterid;
            localStorageService.remove("TPMatterid");
        }

        return {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            sUserGrpCd: localStorageService.get("userProfileData").UserGroupCode,
            iMatterId: matterId,
            sMatterName: matterName,
            sClaimNumber: claimNumber,
            iVendorId: vendorId,
            iStatusId: statusId,
            FromDate: FromDate,
            ToDate: ToDate,
            ExpenseId: expenseId,
            VendorInvoiceNo: VenInvoiceNo,
            sSortColumn: "",
            iFirstRow: $scope.iFirstRow,
            iLastRow: $scope.iLastRow,
            gridFilter: $scope.gridFilter
        };
    };

    $scope.GetGridFilterData = function (data) {
        var gridFilter = [];

        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GetGridFieldName(fValue['field']);
                    var valuex = fValue['value'];
                    var operator = fValue['operator'];

                    if (field === "invoice_date" || field === "payment_dt") {
                        valuex = kendo.toString(kendo.parseDate(valuex, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    else if (field === "First_Name+Last_Name" && operator === "eq") {
                        valuex = valuex.replace(/\s/g, '');
                    }
                    else if (field === "duplicate_ind") {
                        if (valuex.toUpperCase() === "NO") valuex = 'N';
                        if (valuex.toUpperCase() === "YES") valuex = 'Y';
                    }

                    gridFilter.push({ field: field, operators: fValue['operator'], value: valuex });
                });
            }
        }

        return gridFilter;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case 'ExpenseId':
                return 'expense_id';
            case 'VendorName':
                return 'DA.First_Name+DA.Last_Name';
            case 'MatterId':
                return 'Third_Party_Expenses.matter_id';
            case 'MatterName':
                return 'Matters.matter_name';
            case 'ClaimNumber':
                return 'claim_number';
            case 'InvoiceDate':
                return 'invoice_date';
            case 'InvoiceAmount':
                return 'amount';
            case 'VendorInvoiceNumber':
                return 'vendor_invoice_number';
            case 'Status':
                return 'TPE_Status_desc';
            case 'ApprovedBy':
                return 'e.LAST_NAME+e.FIRST_NAME';
            case 'Description':
                return 'descr';
            case 'DuplicateInd':
                return 'duplicate_ind';
            case 'CheckNumber':
                return 'check_number';
            case 'PaymentDt':
                return 'payment_dt';
            case 'CurrencyCd':
                return 'currency_cd';
            case 'ClaimRep':
                return 'empRep.LAST_NAME+empRep.FIRST_NAME+empRep.MIDDLE_INITIAL';
        }
    }

    var DocOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Notes Grid Data Export', 'DocumentsGrid'));

    $scope.DocumentsGridOptions = function () {
        DocOptions.autoBind = true;
        DocOptions.columns = [
            { title: "S.No.", template: "#= ++record #", width: 30 },
            { field: "docman_file_details_id", title: "Document Id", hidden: true },
            { field: "detail_doc_name", title: $scope.Labels.DocumentName },
            { field: "authored_by", title: $scope.Labels.Author1, minScreenWidth: mobileWidth },
            {
                field: "authored_dt", title: $scope.Labels.AuthorDate, template: "#=(authored_dt == null) ? ' ' : kendo.toString(kendo.parseDate(authored_dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", minScreenWidth: mobileWidth, attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }
            },
            { field: "file_name", title: $scope.Labels.File, template: '<a href="##" ng-click="openTPEDoc(#=docman_file_details_id#, $event)">#=file_name#</a>' }];
        DocOptions.dataBinding = function () {
            record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        };
        DocOptions.dataSource = $scope.DocDetailsDataSource;

        return DocOptions;
    };

    $scope.InvoiceGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('VendorInvoiceGridExport', 'tpeInvoiceGrid'));
    $scope.InvoiceGridOptions.autoBind = false;
    $scope.InvoiceGridOptions.dataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getTPExpenseAPI,
                dataType: "json",
                type: 'POST',
                cache: false,
                contentType: 'application/json; charset=utf-8',
            },
            parameterMap: function (data, type) {

                $scope.gridFilter = $scope.GetGridFilterData($("#tpeInvoiceGrid").data("kendoGrid").dataSource.filter())

                if (type === "read") {
                    if (isFindClicked === true) {
                        $scope.iFirstRow = 0;
                        $scope.iLastRow = data.take;
                        isFindClicked = false;
                        $scope.gridFilter = [];
                    }
                    else {
                        $scope.iFirstRow = data.skip + 1;
                        $scope.iLastRow = data.skip + data.take;
                    }

                    $scope.gridData = $scope.takeSearchData();
                    var sort = $("#tpeInvoiceGrid").data("kendoGrid").dataSource.sort();
                    $scope.gridData.sSortColumn = $scope.GetGridSortColumn(sort);
                }

                return JSON.stringify($scope.gridData);
            }
        },
        pageSize: $scope.InvoiceGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            data: "TPESearchResult",
            model: {
                fields: {
                    VendorName: { type: "string" },
                    MatterId: { type: "number" },
                    MatterName: { type: "string" },
                    ClaimNumber: { type: "string" },
                    InvoiceDate: { type: "date" },
                    InvoiceAmount: { type: "number" },
                    ExpenseId: { type: "number" },
                    VendorInvoiceNumber: { type: "string" },
                    Status: { type: "string" },
                    ApprovedBy: { type: "string" },
                    Description: { type: "string" },
                    DuplicateInd: { type: "string" },
                    CheckNumber: { type: "string" },
                    PaymentDt: { type: "date" },
                    CurrencyCd: { type: "string" },
                    ClaimRep: { type: "string" }
                }
            },
            total: "TotalRows",
        }
    });

    $scope.InvoiceGridOptions.dataBinding = function (e) {
        record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
    };

    $scope.InvoiceGridOptions.dataBound = function (e) {
        var mytpeid = localStorageService.get("TPExpenseId");

        if (mytpeid !== null && mytpeid !== "undefined" && mytpeid !== "" && mytpeid !== 0) {
            var params = { "Action": "U", "ExpenseId": mytpeid, "Status": "SUBMITTED" };
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/AddExpense/AddExpense.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Update Third Party Expense", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, $scope.OnExpenseDialogClose);

            var dialog = $("#dialog").data("kendoWindow");
            dialog.title("Update Third Party Expense");
        }
    };

    $scope.InvoiceGridOptions.detailCollapse = function (e) {
    };

    $scope.InvoiceGridOptions.detailExpand = function (e) {
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.tpeInvoiceGrid.collapseRow($scope.expandedRow);
        }
        $scope.expandedRow = e.masterRow;
    };

    $scope.InvoiceGridOptions.detailInit = function (e) {

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iExpenseId: e.data.ExpenseId
        };
        $scope.MatterId = e.data.MatterId;
        $scope.NotesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Notes Grid Data Export', 'NotesGrid'));

        $scope.NotesGridOptions.autoBind = true;
        $scope.NotesGridOptions.columns = [
            {
                field: "SubmittedOn", title: $scope.Labels.Datelbl, template: "#= kendo.toString(kendo.parseDate(SubmittedOn, 'yyyy-MM-dd'), 'MM/dd/yyyy') #", attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                }
            },
            { field: "Author", title: $scope.Labels.Author },
            { field: "Notes", title: $scope.Labels.Notes }];

        $scope.NotesGridOptions.dataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getTPExpenseByExpenseIdAPI,
                    dataType: "json",
                    data: inputData,
                    cache: false,
                },
                requestEnd: function (e) {
                    $scope.TPEBasicInfo = e.response;
                    options.success(e.response);
                }
            },
            serverFiltering: false,
            pageSize: $scope.NotesGridOptions.pageable.pageSize,
            schema: {
                parse: function (data) {
                    var notes = [];
                    for (var i = 0; i < data.length; i++) {
                        var note = data[i];
                        note.SubmittedOn = kendo.toString(kendo.parseDate(note.SubmittedOn, 'yyyy-MM-dd'), 'MM/dd/yyyy');
                        notes.push(note);
                    }
                    return notes;
                },
                model: {
                    id: "",
                    fields: {
                        LineItemId: { type: "number" },
                        SubmittedOn: { type: "date" },
                        SubmittedBy: { type: "string" },
                        Author: { type: "string" },
                        Notes: { type: "string" }
                    }
                }
            }
        });

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iDocId: e.data.DocmanFileDetailsId
        };

        $scope.DocDetailsDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTPEDocumentDetailsAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: DocOptions.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        docman_file_details_id: { type: "number" },
                        docman_files_id: { type: "number" },
                        version_num: { type: "string" },
                        //file_data: { type: "byte" },
                        detail_doc_name: { type: "string" },
                        file_name: { type: "string" },
                        authored_by: { type: "string" },
                        authored_dt: { type: "date" },
                    }
                }
            }
        });

        $scope.DocumentsGrid = e.detailRow.find(".DocumentsGrid").data("kendoGrid");
        $scope.DocumentsGrid.setDataSource($scope.DocDetailsDataSource);
    };

    $scope.InvoiceGridOptions.columns = [{
        title: "#", template: "#= ++record #", width: "3%"
    }, {
        field: "VendorName",
        title: $scope.Labels.Vendor1,
        width: "10%"
    }, {
        field: "MatterId",
        title: $scope.Labels.MatterID,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        hidden: true
    }, {
        field: "MatterName",
        template: '<a href="##" ng-click="ShowMatterInfoPopup(#=MatterId#, $event)">#=MatterName#</a>',
        title: $scope.Labels.Matter,
        width: "20%"
    }, {
        field: "ClaimNumber",
        title: $scope.Labels.ClaimNumber,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        }
    }, {
        field: "InvoiceDate",
        title: $scope.Labels.InvoiceDate,
        template: "#= kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        minScreenWidth: mobileWidth
    }, {
        field: "InvoiceAmount",
        title: $scope.Labels.InvoiceAmount,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        format: "{0:n2}"
    }, {
        field: "ExpenseId",
        title: $scope.Labels.ExpenseId,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        }
    }, {
        field: "VendorInvoiceNumber",
        title: $scope.Labels.VendorInvoiceNo,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        }
    }, {
        field: "Status",
        title: $scope.Labels.Status1
    },{
            field: "ApprovedBy",
            title: "Approved By",
    }, {
        field: "Description",
        title: $scope.Labels.Description,
        hidden: true
    }, {
        field: "DuplicateInd",
        title: $scope.Labels.DuplicateInd,
        minScreenWidth: mobileWidth
    }, {
        field: "CheckNumber",
        title: $scope.Labels.CheckNumber,
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        minScreenWidth: mobileWidth
    }, {
        field: "PaymentDt",
        title: $scope.Labels.PaymentDate,
        template: "#=(PaymentDt== null) ? ' ' : kendo.toString(kendo.parseDate(PaymentDt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
        attributes: {
            "class": "textalignright"
        },
        headerAttributes: {
            "class": "textalignright"
        },
        minScreenWidth: mobileWidth
    }, {
        field: "CurrencyCd",
        title: $scope.Labels.Currency,
        hidden: true
    }, {
        field: "ClaimRep",
        title: $scope.Labels.ClaimRep
    },
     {
         template: kendo.template($("#command-template").html()),
         width: "10%"
     }];

    $scope.EditTPEData = function (dataItem) {
        var params = { "Action": "U", "ExpenseId": dataItem.ExpenseId, "Status": dataItem.Status };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/AddExpense/AddExpense.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Update Third Party Expense", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, $scope.OnExpenseDialogClose);

        var dialog = $("#dialog").data("kendoWindow");
        dialog.title("Update Third Party Expense");
    };

    $scope.ViewTPEData = function (dataItem) {
        var params = { "Action": "V", "ExpenseId": dataItem.ExpenseId, "Status": dataItem.Status };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/AddExpense/AddExpense.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "View Third Party Expense", _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.OnExpenseDialogClose);

        var dialog = $("#dialog").data("kendoWindow");
        dialog.title("View Third Party Expense");
    };

    $scope.OnExpenseDialogClose = function () {
        localStorageService.add("TpeRef", "YES");

        var currentPageTemplate = $route.current.templateUrl;
        $templateCache.remove(currentPageTemplate);
        $route.reload();

        window.location.href = returnFullUrl('/Invoice/ThirdPartyExpense/');
        $scope.InvoiceGridOptions.dataSource.read();
    };

    $scope.DeleteTPEData = function (dataItem) {
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteExpenseAPI,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId,
                                iExpenseId: dataItem.ExpenseId,
                            },
                            dataType: "json",
                            success: function (result) {

                                $scope.InvoiceGridOptions.dataSource.read();
                                showLssNotification('', 'Data deleted successfully', 'success');
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
    }

    $scope.ShowMatterInfoPopup = function (matterId, $event) {
        $event.preventDefault();
        localStorageService.add("HideSaveAndCancelButtons", true);
        var params = { "matterId": matterId, "firmId": 0, 'PopupIndicator': $scope.PopupIndicator };
        commonLssService.setPopupParameters(params);

        var _url = returnAppUrl(true) + "/Views/Matter/Matter/MatterInformationPage.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Matter Information", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, null);
    }

    $scope.openTPEDoc = function (docFileId, $event) {
        $event.preventDefault();
        $http({
            method: 'GET',
            cache: false,
            url: "" + openTPEDocumentAPI + "?iEnvId=" + localStorageService.get("userProfileData").EnvId + "&docID=" + docFileId + "&iMatId=" + $scope.MatterId + "&sDocTypeCode=UU",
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
            //info[0].replace(/^^/g, ' ');
            var strFileName = headers.filename;
            var filename = strFileName || 'download.bin';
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
                var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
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
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });
    }

    $scope.AddExpense = function () {
        var params = { "Action": "I", "ExpenseId": 0, "Status": 0 };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/AddExpense/AddExpense.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Add Third Party Expense", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, $scope.OnExpenseDialogClose);

        var dialog = $("#dialog").data("kendoWindow");
        dialog.title($scope.Labels.lblThirdParExp);
    }

    var url = window.location.hash;
    var Ids = url.substring(url.lastIndexOf('/') + 1);
    var _matterId = Ids.split(",")[0];
    var _expenseId = Ids.split(",")[1];

    localStorageService.add("TPExpenseId", _expenseId !== "" ? _expenseId : 0);

    if (_matterId != "") {
        //todo: clear search criteria from local storage
        if (localStorageService.get("TPE_VendorId") !== null)
            localStorageService.remove("TPE_VendorId");
        if (localStorageService.get("TPE_VendorText") !== null)
            localStorageService.remove("TPE_VendorText");
        if (localStorageService.get("TPE_StatusId") !== null)
            localStorageService.remove("TPE_StatusId");
        if (localStorageService.get("TPE_SearchByType") !== null)
            localStorageService.remove("TPE_SearchByType");
        if (localStorageService.get("TPE_SearchText") !== null)
            localStorageService.remove("TPE_SearchText");
        if (localStorageService.get("TPE_FromDate") !== null)
            localStorageService.remove("TPE_FromDate");
        if (localStorageService.get("TPE_ToDate") !== null)
            localStorageService.remove("TPE_ToDate");

        localStorageService.add("TPMatterid", _matterId);
        $scope.InvoiceGridOptions.autoBind = true;
        $scope.showInvoiceGrid = true;
        $scope.showMessage = false;
        $scope.showAddExpense = false;
        var panelbar = $("#panelbar").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));
    }

    $(document).ready(function () {
        setTimeout(function () {
            if (localStorageService.get("TpeRef") === "YES") {
                localStorageService.remove("TpeRef");
                $scope.showInvoiceGrid = true;
                $scope.showMessage = false;
                $scope.showAddExpense = false;

                $scope.InvoiceGridOptions.dataSource.page(1);
                var panelbar = $("#panelbar").data("kendoPanelBar");
                panelbar.collapse($("li", panelbar.element));
            }
            else {
                if (localStorageService.get("ssoExpenseId") !== null) {
                    var ssoExpId = localStorageService.get("ssoExpenseId");
                    $('#SearchByComboBox').data("kendoComboBox").value("4");
                    $("#SearchText").val(ssoExpId);
                    $scope.loadInvoiceGrid();
                    localStorageService.remove("ssoExpenseId");
                }
            }
        });
    });

}]);
