lssMvcApp.controllerProvider.register("mattersavedSearchCtrl", ['$scope', '$controller', '$rootScope', 'commonLssService', '$timeout', '$route', '$location', function ($scope, $controller, $rootScope, commonLssService, $timeout, $route, $location) {
    updateTokens();
    $scope.MatterListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Event Type Grid Export', 'MatterListGrid'));
    $scope.MatterListGridOptions.columns = [
    {
        field: "MatterId", title: "Matter Id",
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, width: "90px"
    },
     {
         field: "MatterName", title: "Matter Name", width: "150px"
     },
    { field: "FirmName", title: "Firm Name", width: "120px" },
    { field: "ClaimNumber", title: "Claim Number", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, width: "120px" },
    { field: "ClaimRep", title: "Claim Handler", width: "120px" },
    { field: "LOB", title: "LOB", width: "120px" },
     { command: [{ text: " ", imageClass: "k-icon k-update", click: selectItem }], title: "Select", width: "90px" }

    ];
    $scope.LoadMatterList = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                var result = localStorageService.get("Matterresult");
                setTimeout(function () {
                    options.success(result);
                }, 500);
            },
        },
        schema: {
            id: "",
            model: {
                fields: {
                    MatterId: { type: "number" },
                    MatterName: { type: "string" },
                    FirmName: { editable: false, type: "string" },
                    ClaimNumber: { editable: false, type: "string" },
                    LOB: { editable: false, type: "string" },
                    ClaimRep: { editable: false, type: "string" },
                }
            }
        },
        pageSize: $scope.MatterListGridOptions.pageable.pageSize
    });

    $scope.MatterListGridOptions.dataSource = $scope.LoadMatterList;
    // $scope.ClaimListGridOptions.autobind = false;

    $scope.MatterListGridOptions.autoBind = true;
    function selectItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        //_matterId = prevmatte.matterID;
        // _firmId = prevmatte.FirmId;
        $location.url("/Matter/Matter/MatterInfo/" + dataItem.MatterId + "," + dataItem.FirmId + "," + dataItem.MatterId);
        //  localStorageService.add("matterId", dataItem.matterID);
        //  $route.reload();
        $rootScope.modalInstance.dismiss('cancel');
        $scope.$apply();
    }
    $scope.cancel = function () {
        $rootScope.modalInstance.dismiss('cancel');
    };
}]);