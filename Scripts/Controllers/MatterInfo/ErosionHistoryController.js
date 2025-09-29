lssMvcApp.controllerProvider.register("ErosionHistoryController", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("_matterId");
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.ShowScreenData = localStorageService.get("UseParentDeductible");


    $scope.ErosionHistoryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Erosion History Grid Export', 'ErosionHistoryGrid'));

    //Set Datasource for the Grid 
    $scope.LoadErosionHistoryGrid = new kendo.data.DataSource({
        type: "json",

        transport: {

            read: function (options) {
                $.ajax({
                    url: getErosionHistoryAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                        matterId: MatterId
                    },
                    async: true,
                    cache: false,
                    success: function (result) {

                        options.success(result.Table);
                    },
                    error: function (result) {
                    }
                });
            },


        },
        schema: {
            model: {
                id: "HISTORYID",
                fields: {}
            }
        },
        pageSize: $scope.ErosionHistoryGridOptions.pageable.pageSize,
    });


    // Set Grid Column properties
    $scope.ErosionHistoryGridOptions.columns = [
        {
            field: "HISTORYID", title: "HISTORY ID", hidden: true, menu: false,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "MATTER_ID", title: $scope.Labels.grdLblMatterId
        },
        {
            field: "INVOICE_ID", title: $scope.Labels.grdLblInvoiceId
        },
        {
            field: "DEDUCTIBLE", title: $scope.Labels.grdLblDeductible, format: "{0:N2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "FINAL_AMT", title: $scope.Labels.grdLblFinalAmount, format: "{0:N2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "REMAINING_DEDUCTIBLE", title: $scope.Labels.grdLblRemainingDeductible, format: "{0:N2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        { field: "CURRENT_MILESTONE", title: $scope.Labels.grdLblRecapOrRecon },
        { field: "MILESTONE_DTM", title: $scope.Labels.grdLblFinalOrReconDate, template: "#= (MILESTONE_DTM === null?' ':kendo.toString(kendo.parseDate(MILESTONE_DTM), 'MMM dd yyyy HH:mm:ss'))#" }
    ];


    // Set Grid Properties
    $scope.ErosionHistoryGridOptions.dataSource = $scope.LoadErosionHistoryGrid;
    $scope.ErosionHistoryGridOptions.toolbar = false;
    $scope.ErosionHistoryGridOptions.autoBind = true;
    $scope.ErosionHistoryGridOptions.editable = false;

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

}]);
