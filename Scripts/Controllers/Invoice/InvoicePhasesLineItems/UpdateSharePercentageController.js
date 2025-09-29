lssMvcApp.controllerProvider.register("UpdateSharePercentageCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {

    updateTokens();
    commonLssService.setTitle("Update Share Percentage");

    var matterId = localStorageService.get("SelectedMatterId");

    //$scope.Labels = GetScreenLocalizationLabels("InvoiceDiscountPrompt");
    $scope.Labels = commonLssService.getCurrentLabels();

    $("#sharePct").kendoNumericTextBox({
        format: "#.###",
        decimals: 3,
        min: 0,
        max: 100,
        step: 1,
    });

    $.ajax({
        url: getSharePctByMatterId,
        dataType: "json",
        data: {
            EnvId: localStorageService.get("userProfileData").EnvId,
            MatterId: matterId
        },
        async: true,
        cache: false,
        success: function (result) {
            if (result) {
                $('#sharePct').data("kendoNumericTextBox").value(result);
            }
        },
        error: function (result) {
        }
    });

    $scope.SharePercentageSave = function () {
        $.ajax({
            url: updateOccforSharePctAPI,
            data: {
                matterId: matterId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                sharePct: $('#sharePct').data("kendoNumericTextBox").value()
            },
            dataType: "json",
            success: function (result) {
                $('.vwpanel-close').click();
            }
        });
    }
}]);
