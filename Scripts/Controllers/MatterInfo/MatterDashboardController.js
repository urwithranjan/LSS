lssMvcApp.controllerProvider.register("MatterDashboardCtrl", ['$scope', 'commonLssService', 'lssAPIFactory', function ($scope, commonLssService, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("DashBoard");
   // $scope.Labels = commonLssService.getCurrentLabels();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.MatterDashBoardGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Dashboard Grid Export', 'MatterDashBoardGrid'));
    $scope.LoadDashboardGridGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', MatterDashboardAPI,
                {
                    envId: Env,
                    iEmpId: EmployeeId,
                
                })
            .success(function (result) {
                $scope.dataSourceDashboard = jQuery.extend([], result);
                $scope.result = result.Table;
                options.success($scope.result);
              

            })
            .error(function (result) {
                alert(result);
            });

            }
        },
        schema: {
            model: {
                fields: {
                    pending_count: { type: "number" },
                    non_mm_pending_count: { type: "number" },
                    pending_budget: { type: "number" },
                    paid_amt: { type: "number" },
                    reserve_amt: { type: "number" },
                    paid_alae_amt: { type: "number" }
                }
            }
        },
        pageSize: $scope.MatterDashBoardGridOptions.pageable.pageSize
    });
    $scope.MatterDashBoardGridOptions.dataSource = $scope.LoadDashboardGridGrid;
    //   $scope.DashboardGridOptions.groupable = false;
    $scope.MatterDashBoardGridOptions.columns = [

          { field: "pending_count", title: "E-Billing Pending", attributes: { "class": "textalignright" }, },
          { field: "non_mm_pending_count", title: "Case management Pending", attributes: { "class": "textalignright" }, },
          { field: "pending_budget", title: "Budget Remaining", format: "{0:n2}", attributes: { "class": "textalignright" }, },
          { field: "paid_amt", title: "Total Legel Paid", format: "{0:n2}", attributes: { "class": "textalignright" }, },
          { field: "reserve_amt", title: "Current Reserve", format: "{0:n2}", attributes: { "class": "textalignright" }, },
          { field: "paid_alae_amt", title: "Total", format: "{0:n2}", attributes: { "class": "textalignright" }, },


    ];
}]);