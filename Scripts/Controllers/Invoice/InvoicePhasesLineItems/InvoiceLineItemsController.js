
lssMvcApp.controllerProvider.register("InvoiceLineItemsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Line Items");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmInvoiceLineItems) != 'undefined')
            confirmLeavePage(event, $scope.frmInvoiceLineItems.$dirty, commonLssService.getTarget())
    });
    var profileData = localStorageService.get("userProfileData");
    var iInvoiceIds = localStorageService.get("multipleInvoiceIds");
    var InvDocHome = localStorageService.get("InvoiceLineItems");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.InvoiceLIGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Line Items Grid Export', 'InvoiceLIGrid'));

    $scope.InvoiceLIGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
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
    $scope.InvoiceLIGridOptions.dataBound = function () {
        commonLssService.CheckGrid('LSS Invoice Line Items Grid Export', 'InvoiceLIGrid');
        for (var i = 0; i < this.columns.length; i++) {
            this.autoFitColumn(i);
        }
    }
    $scope.InvoiceLIGridOptions.columns = [
        { field: "InvoiceId", title: "Invoice Id", width: "6%" },
        { field: "LiSeq", title: $scope.Labels.INHLI_LiSeq, width: "5%" },
        { field: "TaskDate", title: $scope.Labels.INHLI_TaskDate, template: "#= (TaskDate === null?' ':kendo.toString(kendo.parseDate(TaskDate), 'MM/dd/yyyy'))#", width: "6%" },
        { field: "LineItemTypeCD", title: $scope.Labels.INHLI_LineItemTypeCD, width: "5%" },
        { field: "PhaseCd", title: $scope.Labels.INHLI_Phase, width: "5%" },
        { field: "Timekeeper", title: $scope.Labels.INHLI_Timekeeper, width: "5%" },
        { field: "Narrative", title: $scope.Labels.INHLI_Narrative, width: "28%" },
        { field: "SubmittedAmount", title: $scope.Labels.INHLI_SubmittedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "AuditedAmount", title: $scope.Labels.INHLI_AuditedAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "FinalAmount", title: $scope.Labels.INHLI_FinalAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "ReconAmount", title: $scope.Labels.INHLI_ReconAmount, width: "10%", format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
    ];

    if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
        if ($(".vwpanel-header").find(".InvoiceLITitle") !== undefined && $(".vwpanel-header").find(".InvoiceLITitle") !== null
            && $(".vwpanel-header").find(".InvoiceLITitle").length === 0) {
            $('.vwpanel-header').find('span').remove();
            $(".vwpanel-header").append("<div class='InvoiceLITitle'><span>" + $scope.Labels.HeaderTitle + "</span></div>");
        }
    }

    $(".vwpanel-close").click(function () {
        if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
            if ($(".vwpanel-header").find(".InvoiceLITitle") !== undefined && $(".vwpanel-header").find(".InvoiceLITitle") !== null) {
                $(".vwpanel-header").find(".InvoiceLITitle").remove();
                $('.vwpanel-header').find('span').remove();
                $(".vwpanel-header").append("<div style='float: right'><span class='smallText ng-binding'>" + "Selected Invoice: " + $scope.SelectedInvoiceId + "</span></div>");
            }
        }

        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    });


}]);