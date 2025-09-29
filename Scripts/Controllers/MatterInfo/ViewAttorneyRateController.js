var profileData = localStorageService.get("userProfileData");

lssMvcApp.controllerProvider.register("ViewAttorneyRateCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    commonLssService.setTitle("ViewAttorneyRate");

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = localStorageService.get("commonLabels");
    $scope.OverallCompRating = 0;
    var matterId = sessionStorage.getItem("MatterId") == null ? localStorageService.get("MatterId") : sessionStorage.getItem("MatterId");

    $scope.Labels.lblOrerallRating = kendo.format($scope.Labels.lblOrerallRating, matterId);

    $.ajax({
        url: getAttorneyRatingReportAPI,
        data: {
            iEnvId: profileData.EnvId,
            iMatterId: matterId,
        },
        dataType: "json",
        success: function (result) {
            if (result !== null) {
                $scope.AttorneysRating = result;
                $scope.OverallCompRating = result[0].OverallCompositeRating;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        },
        error: function (result) {
            console.log(result);
           debugger
        }
    });
}]); //End of Notes controller
