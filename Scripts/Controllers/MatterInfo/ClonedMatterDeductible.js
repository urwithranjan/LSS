lssMvcApp.controllerProvider.register("ClonedMatterDeductible", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("_matterId");
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.ShowScreenData = localStorageService.get("UseParentDeductible");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.btnSaveDisabled = true;

    $.ajax({
        url: getClonedMattersAPI,
        dataType: "json",
        data: {
            envId: Env,
            matterId: MatterId
        },
        async: false,
        cache: false,
        success: function (result) {
            $scope.ClonedMattersList = result;
        },
        error: function (result) {
        }
    });
    $scope.UpdateFlag = function (cMatterID) {
        var flag = $("#" + cMatterID)[0].checked ? 'Y' : 'N';
        $scope.ClonedMattersList.forEach(function (elem, index) {
            if (elem.MatterID == cMatterID) {
                elem.UseParentDeductible = flag;
            }
        });
        $scope.btnSaveDisabled = false;
    }
    $scope.SelectionSave = function () {

        $.ajax({
            url: UpdateParentDeductibleFlagAPI,
            dataType: "json",
            data: {
                envId: Env,
                matterId: JSON.stringify($scope.ClonedMattersList)
            },
            async: true,
            cache: false,
            success: function (result) {
                $scope.CancelClick();
            },
            error: function (result) {
            }
        });
    }
    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }
}]);