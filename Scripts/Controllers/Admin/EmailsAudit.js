lssMvcApp.controllerProvider.register("EmailsAuditCtrl", ['$scope', 'commonLssService', '$http', '$filter', '$state', function ($scope, commonLssService, $http, $filter, $state) {
    updateTokens();

    var userProfileData = localStorageService.get("userProfileData").EnvId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var isFindClicked = false;
    angular.element(document).ready(function () {
        $scope.SearchLawFirmDataSource = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getVendorsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            compId: localStorageService.get("userProfileData").CompanyId,
                            compType: localStorageService.get("userProfileData").CompanyTypeCode
                        },
                        dataType: "json",
                        success: function (result) {
                            $("#wrapper").addClass("toggled");
                            $scope.adjustGridWidth();
                            options.success(result);
                            $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        };
    });

    $scope.EmailsAuditGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Assure Legal Emails Audit', 'EmailsAuditGrid'));

    $scope.EmailsAuditGridDataSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getEmailsAudit,
                dataType: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
            },
            parameterMap: function (data, type) {
                var sort = $("#EmailsAuditGrid").data("kendoGrid").dataSource.sort();
                $scope.gridData = $scope.takeGridData(data);
                $scope.gridData.PageNumber = data.page;
                $scope.gridData.SortColumn = $scope.GetGridSortColumn(sort);
                $scope.gridData.gridFilter = $scope.GetGridFilterData($("#EmailsAuditGrid").data("kendoGrid").dataSource.filter());

                if (isFindClicked) {
                    isFindClicked = false;
                    $scope.gridData.gridFilter = [];
                }

                return JSON.stringify($scope.gridData);
            }
        },
        serverPaging: false,
        serverFiltering: true,
        schema: {
            model: {
                id: "",
                fields: {
                    FROM_EMAIL: { type: "string" },
                    TO_EMAIL: { type: "string" },
                    CC_EMAIL: { type: "string" },
                    BCC_EMAIL: { type: "string" },
                    EMAIL_SUBJECT: { type: "string" },
                    EMAIL_BODY: { type: "string" },
                    EMAIL_TYPE: { type: "string" },
                    SENT_DT: { type: "date" },
                    FIRM_ID: { type: "number" },
                    FIRM_NAME: { type: "string" },
                    MATTER_ID: { type: "number" },
                    MATTER_NAME: { type: "string" },
                    INVOICE_ID: { type: "number" },
                    DOC_VERSION: { type: "number" },
                    SENT_BY: { type: "number" },
                    SENDER: { type: "string" }
                }
            },
            total: function (response) {
                if (response == null)
                    return 0;
                else
                    return response.length;
            }
        },
        pageSize: $scope.EmailsAuditGridOptions.pageable.pageSize,

    });
    $scope.EmailsAuditGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Control Log  Maintenance Export', 'EmailsAuditGrid');
    }

    $scope.EmailsAuditGridOptions.dataSource = $scope.EmailsAuditGridDataSource;
    $scope.EmailsAuditGridOptions.autoBind = true;
    $scope.EmailsAuditGridOptions.scrollable = true;
    $scope.EmailsAuditGridOptions.resizable = true;
    $scope.EmailsAuditGridOptions.selectable = "row";
    $scope.EmailsAuditGridOptions.columns = [
        { field: "FROM_EMAIL", width: "5%", title: "From", minScreenWidth: mobileWidth },
        { field: "TO_EMAIL", width: "5%", title: "To", minScreenWidth: mobileWidth },
        { field: "CC_EMAIL", width: "5%", title: "Cc", minScreenWidth: mobileWidth },
        { field: "BCC_EMAIL", width: "5%", title: "Bcc", hidden: true },
        { field: "EMAIL_SUBJECT", width: "25%", title: "Subject", minScreenWidth: mobileWidth },
        { field: "EMAIL_BODY", width: "10%", title: "Body", hidden: true },
        { field: "EMAIL_TYPE", width: "5%", title: "Type", minScreenWidth: mobileWidth },
        { field: "SENT_DT", width: "5%", format: "{0: MM/dd/yyyy}", title: "Sent On", minScreenWidth: mobileWidth },
        { field: "SENT_BY", width: "0%", title: "Sent By", hidden: true },
        { field: "SENDER", width: "5%", title: "Sender", minScreenWidth: mobileWidth },
        { field: "DOC_VERSION", width: "5%", title: "Doc Version", minScreenWidth: mobileWidth },
        { field: "FIRM_ID", width: "0%", title: "Firm Id", hidden: true },
        { field: "FIRM_NAME", width: "10%", title: "Firm Name", minScreenWidth: mobileWidth },
        { field: "MATTER_ID", width: "5%", title: "Matter Id", minScreenWidth: mobileWidth },
        { field: "MATTER_NAME", width: "10%", title: "Matter Name", minScreenWidth: mobileWidth },
        { field: "INVOICE_ID", width: "5%", title: "Invoice Id", minScreenWidth: mobileWidth }]

    $scope.GetGridSortColumn = function (data) {
        if (data) {
            if (data.length != 0) {
                switch (data[0].field) {
                    case "FROM_EMAIL":
                        gridsortColumn = "FROM_EMAIL" + " " + data[0].dir;
                        break;
                    case "TO_EMAIL":
                        gridsortColumn = "TO_EMAIL" + " " + data[0].dir;
                        break;
                    case "CC_EMAIL":
                        gridsortColumn = "CC_EMAIL" + " " + data[0].dir;
                        break;
                    case "BCC_EMAIL":
                        gridsortColumn = "BCC_EMAIL" + " " + data[0].dir;
                        break;
                    case "EMAIL_SUBJECT":
                        gridsortColumn = "EMAIL_SUBJECT" + " " + data[0].dir;
                        break;
                    case "EMAIL_BODY":
                        gridsortColumn = "EMAIL_BODY" + " " + data[0].dir;
                        break;
                    case "EMAIL_TYPE":
                        gridsortColumn = "EMAIL_TYPE" + " " + data[0].dir;
                        break;
                    case "SENT_DT":
                        gridsortColumn = "SENT_DT" + " " + data[0].dir;
                        break;
                    case "SENT_BY":
                        gridsortColumn = "SENT_BY" + " " + data[0].dir;
                        break;
                    case "SENDER":
                        gridsortColumn = "SENDER" + " " + data[0].dir;
                        break;
                    case "DOC_VERSION":
                        gridsortColumn = "DOC_VERSION" + " " + data[0].dir;
                        break;
                    case "FIRM_ID":
                        gridsortColumn = "FIRM_ID" + " " + data[0].dir;
                        break;
                    case "FIRM_NAME":
                        gridsortColumn = "FIRM_NAME" + " " + data[0].dir;
                        break;
                    case "MATTER_ID":
                        gridsortColumn = "MATTER_ID" + " " + data[0].dir;
                        break;
                    case "MATTER_NAME":
                        gridsortColumn = "MATTER_NAME" + " " + data[0].dir;
                        break;
                    case "INVOICE_ID":
                        gridsortColumn = "INVOICE_ID" + " " + data[0].dir;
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

    $scope.takeGridData = function (data) {
        var matterId = $("#txtMatterId").val() === "" ? 0 : $("#txtMatterId").val();
        var invoiceId = $("#txtInvoiceId").val() === "" ? 0 : $("#txtInvoiceId").val();
        var matterName;
        var firmName;
        var firmId;

        if (!$("#txtMatterName").val())
            matterName = null;
        else
            matterName = "%" + EscapeSpecialChars($("#txtMatterName").val().trim()) + "%";

        if ($("#LawFirmComboBox").val() === "" || $("#LawFirmComboBox").val() === null || $("#LawFirmComboBox").val() === "All") {
            firmName = null;
        }
        else {
            firmName = $('#LawFirmComboBox').data('kendoComboBox').text();
        }

        if (firmName === null) {
            firmId = null;
        }
        else {
            firmId = $("#LawFirmComboBox").val();
        }

        return {
            FirmName: firmName,
            FirmId: firmId,
            MatterName: matterName,
            MatterId: matterId,
            InvoiceId: invoiceId,
            SortColumn: "",
            SortOrder: "",
            PageNumber: "1",
            TotalRecordToFetch: data.pageSize,
        };
    };

    $scope.SearchEmails = function () {
        isFindClicked = true;
        $scope.EmailsAuditGridOptions.dataSource.page(1);
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.ClearSerachFilter = function () {
        $("#txtMatterId").val("");
        $("#txtMatterName").val("");
        $("#txtInvoiceId").val("");
        $('#LawFirmComboBox').data("kendoComboBox").select(-1);
    }

    $scope.GetGridFilterData = function (data) {

        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var fieldName = $scope.GetGridFieldName(fValue['field']);
                    gridFilter.push({ field: fieldName, operators: fValue['operator'], value: fValue['value'] })
                });
                return gridFilter;
            }
        }
        return null;
    };

    $scope.GetGridFieldName = function (field) {
        switch (field) {
            case "FROM_EMAIL":
                return "FROM_EMAIL";
            case "TO_EMAIL":
                return "TO_EMAIL";
            case "CC_EMAIL":
                return "CC_EMAIL";
            case "BCC_EMAIL":
                return "BCC_EMAIL";
            case "EMAIL_SUBJECT":
                return "EMAIL_SUBJECT";
            case "EMAIL_BODY":
                return "EMAIL_BODY";
            case "EMAIL_TYPE":
                return "EMAIL_TYPE";
            case "SENT_DT":
                return "SENT_DT";
            case "FIRM_ID":
                return "FIRM_ID";
            case "FIRM_NAME":
                return "FIRM_NAME";
            case "MATTER_ID":
                return "MATTER_ID";
            case "MATTER_NAME":
                return "MATTER_NAME";
            case "INVOICE_ID":
                return "INVOICE_ID";
            case "DOC_VERSION":
                return "DOC_VERSION";
            case "SENT_BY":
                return "SENT_BY";
            case "SENDER":
                return "SENDER";
        }
    };

    $scope.adjustGridWidth = function () {
        var grid = $("#EmailsAuditGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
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
