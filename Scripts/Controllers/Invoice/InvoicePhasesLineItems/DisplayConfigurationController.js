lssMvcApp.controllerProvider.register("DisplayConfigurationCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', 'lssAPIFactory', function ($scope, $controller, $timeout, $parse, $http, commonLssService, lssAPIFactory) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Configuration Dialog");

        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmLIConfiguration) != 'undefined')
                confirmLeavePage(event, $scope.frmLIConfiguration.$dirty, commonLssService.getTarget())
        });

        //$scope.Labels = GetScreenLocalizationLabels("LIConfiguration");
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.PhaseCode = localStorageService.get("invPhaseCode");

        LoadLIConfigurationScreen();

        function LoadLIConfigurationScreen() {
            $.ajax({
                url: getPanelLineItemConfigAPI,
                type: 'POST',
                contentType: "application/json",
                data: JSON.stringify({
                    EnvId: localStorageService.get("userProfileData").EnvId,
                    EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                    Component: $scope.PhaseCode
                }),
                dataType: "json",
                cache: false,
                async: false,
                success: function (result) {
                    $scope.LIConfigData = result;
                },
                error: function (result) {
                    alert(result);
                }
            });

            if ($scope.LIConfigData !== undefined) {
                $scope.DisplaySummary = $scope.LIConfigData.DisplaySummary === "Y" ? true : false;
                $scope.DisplayDollarSigns = $scope.LIConfigData.DisplayDollarSigns === "Y" ? true : false;
                $scope.HideTotals = $scope.LIConfigData.HideTotals === "Y" ? true : false;
                $scope.ExceptionNoteEyeCatcher = $scope.LIConfigData.ExceptionNoteEyeCatcher === "Y" ? true : false;
                $scope.UseLargeFont = $scope.LIConfigData.UseLargeFont === "Y" ? true : false;
                $scope.UseReductionIcon = $scope.LIConfigData.UseReductionIcon === "Y" ? true : false;
                $scope.DisplayCircularArrow = $scope.LIConfigData.DisplayCircularArrow === "Y" ? true : false;
                $scope.DisplayGlobalExcludeIcon = $scope.LIConfigData.DisplayGlobalExcludeIcon === "Y" ? true : false;
                $scope.DisplayReconIcon = $scope.LIConfigData.DisplayReconIcon === "Y" ? true : false;
                $scope.ExceptionNoteOpen = $scope.LIConfigData.ExceptionNoteOpen === "Y" ? true : false;
            }
        SetFocus('chkInvSummary', 1000, 1);
        }

        $scope.SaveConfiguration = function () {
            localStorageService.add('saveflag', 'Y');

            FillLIConfigurationData();

            lssAPIFactory.lssAPIConnect('POST', saveLIConfigDataAPI,
               {
                   LIConfigData: JSON.stringify($scope.LIConfigData),
                   Component: $scope.PhaseCode
               })
               .success(function (result) {
                   localStorageService.add("cDirty", 'false');
                   //bootbox.dialog({
                   //    message: "Configuration details updated successfully.",
                   //    title: "Legal Solutions Suite",
                   //    buttons: {
                   //        Yes: {
                   //            label: "OK",
                   //            callback: function () {
                   //                $('.vwpanel-close').click();
                   //            }
                   //        }
                   //    }
                   //});
                   showLssNotification('', 'Configuration details updated successfully.', 'success');
                   $('.vwpanel-close').click();
               })
               .error(function (result) {
                   alert(result);
               });
        }

        function FillLIConfigurationData() {
            $scope.LIConfigData.DisplaySummary = $scope.DisplaySummary === true ? "Y" : "N";
            $scope.LIConfigData.DisplayDollarSigns = $scope.DisplayDollarSigns === true ? "Y" : "N";
            $scope.LIConfigData.ExceptionNoteEyeCatcher = $scope.ExceptionNoteEyeCatcher === true ? "Y" : "N";
            $scope.LIConfigData.UseLargeFont = $scope.UseLargeFont === true ? "Y" : "N";
            $scope.LIConfigData.UseReductionIcon = $scope.UseReductionIcon === true ? "Y" : "N";
            $scope.LIConfigData.DisplayCircularArrow = $scope.DisplayCircularArrow === true ? "Y" : "N";
            $scope.LIConfigData.DisplayGlobalExcludeIcon = $scope.DisplayGlobalExcludeIcon === true ? "Y" : "N";
            $scope.LIConfigData.DisplayReconIcon = $scope.DisplayReconIcon === true ? "Y" : "N";
            $scope.LIConfigData.DisplayHighlightBar = "N";
            
            var currentHideTotals = $scope.HideTotals === true ? "Y" : "N";
            if (currentHideTotals != $scope.LIConfigData.HideTotals) {
                sessionStorage.setItem("invoiceLIHideSubTotals", $scope.HideTotals);
            }

            $scope.LIConfigData.HideTotals = $scope.HideTotals === true ? "Y" : "N";
            //$scope.LIConfigData.UseLargeFont = "N";
            $scope.LIConfigData.ExceptionNoteOpen = $scope.ExceptionNoteOpen === true ? "Y" : "N";
        }
    });

}]);