lssMvcApp.controllerProvider.register("DupMatterCandidateCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

        var Env = localStorageService.get("userProfileData").EnvId;
        var OccurrenceID = localStorageService.get("DupMatterOccurrenceID");
        $scope.DupMatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Documentation Processing Options Grid Export', 'DupMatterGrid'));
        $scope.CheckBoxVal = false;
        $scope.SelectedMatterIDDup = 0;

        $scope.Labels = commonLssService.getCurrentLabels();

        $.ajax({
            url: GetDuplicateCandidatesAPI,
            dataType: "json",
            data: {
                iEnvId: Env,
                OccurrenceID: OccurrenceID
            },
            async: false,
            cache: false,
            success: function (result) {
                $scope.MatterData = result;
            },
            error: function (result) {
            }
        });

        $scope.MatterChecked = function ($event) {
            var CurMatterID = $event.target.id;
            if ($event.currentTarget.checked) {
                $('#MatterDiv').find('td input[type=checkbox]').each(function (index, currentObject) {
                    if (currentObject.id != CurMatterID)
                        $(this).attr('checked', false);
                });
                $scope.SelectedMatterIDDup = CurMatterID;
            }
            else {
                $scope.SelectedMatterIDDup = 0;
            }

        }

        $scope.DupMatterSave = function () {
            if ($scope.SelectedMatterIDDup == 0) {
                localStorageService.add("DupMatterReturnMessage", "New");
            }
            else {
                localStorageService.add("DupMatterReturnMessage", $scope.SelectedMatterIDDup);
            }
            $(".vwpanel-close").click();
        }

        $scope.DupMatterCancel = function () {
            localStorageService.add("DupMatterReturnMessage", "");
            $(".vwpanel-close").click();
        }

}]);