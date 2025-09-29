
lssMvcApp.controllerProvider.register("SisensedashboardCtrl", ['$scope', '$compile', 'commonLssService', 'lssAPIFactory', '$filter', '$sce', function ($scope, $compile, commonLssService, lssAPIFactory, $filter, $sce) {
    updateTokens();
    var _envid = localStorageService.get("userProfileData").EnvId;
    var dashboardId = "669a6300b7755a0033e68887";

    debugger;
    if (UserEmail != "") {
        var UserEmail = localStorageService.get("userProfileData").UserEmail
        $scope.reportURL = SisenseUrl + "/dashboards/" + dashboardId +"?embed=true&email=" + UserEmail;
        $scope.trustedUrl = $sce.trustAsResourceUrl($scope.reportURL);

    }
}]);
 