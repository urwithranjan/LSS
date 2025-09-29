lssMvcApp.controllerProvider.register('vendorController', ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Vendor");

    $scope.VendorGrid = new kendo.data.DataSource({
        toolbar: ["excel"],
        excel: {
            fileName: "VendorGridExport.xlsx",
            proxyURL: "//demos.telerik.com/kendo-ui/service/export",
            filterable: true
        },
        transport: {
            read: {
                url: vendorAPI,
                dataType: 'json'
            }
        }, mobile: true, maxwidth: "600px",
        columns: [
             {
                 field: "InCode",
                 title: "In Code", width: "200px"
             },
             {
                 field: "OutCode",
                 title: "Out Code", width: "200px"
             },
             {
                 field: "VendorName",
                 title: "Vendor Name", width: "200px"
             }
        ]
    });
}]);