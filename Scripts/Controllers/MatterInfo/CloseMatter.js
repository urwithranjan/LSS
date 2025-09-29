lssMvcApp.controllerProvider.register("CloseMatterCtrl", ['$scope', '$route', 'commonLssService', '$templateCache', function ($scope, $route, commonLssService, $templateCache) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {        
        commonLssService.updateFieldSettingsWithMatterInfo("", "");
        $scope.CloseLabels = commonLssService.getCurrentLabels();
        $scope.checkboxModel = {
            PendingClosure: false,
            CloseMatter: false
        };        

        $scope.CheckboxChange = function (key) {
            switch (key) {
                case 'PendingClosure':
                    if ($scope.checkboxModel.PendingClosure) {
                        $scope.checkboxModel.CloseMatter = false;
                        _matterstatusid = 6;
                    }
                    break;
                case 'CloseMatter':
                    if ($scope.checkboxModel.CloseMatter) {
                        $scope.checkboxModel.PendingClosure = false;
                        _matterstatusid = 7;
                    }
                    break;
            }
        }

        $scope.AttorneyInd = function () {            
            var retValue = true;
            var dsAttorneyStatusReqInd = $.ajax({
                url: GetAttorneyCompositeRating,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    iMatterId: localStorageService.get("MatterId")
                },
                async: false,
            });
            if (dsAttorneyStatusReqInd.responseJSON == "N") {
                retValue = false;
            }
            return retValue;
        }


        $scope.UpdateMatterStatus = function () {    
            if ($scope.AttorneyInd()) {
                $.ajax({
                    url: updateMatterStatusAPI,
                    data: {
                        envid: localStorageService.get("userProfileData").EnvId,
                        matterId: localStorageService.get("MatterId"),
                        matterStatusId: _matterstatusid,
                        employeeId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    //success: function (result) { }
                    success: function (result) {
                        //TFS# 17835 JIRA LSS-6006
                        $scope.sendEmailForAttorneyRating();
                        if (result != "") {
                            bootbox.alert({
                                message: result,
                                title: "Alert"
                            });
                        }
                    }

                });
                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
            }
            else {
                bootbox.alert({
                    message: "please complete attorney rating to close the matter",
                    title: "Alert"
                });
            }

        }

        $scope.CancelMatterStaus = function () {
            $scope.checkboxModel.PendingClosure = false;
            $scope.checkboxModel.CloseMatter = false;
            $(".vwpanel").find(".vwpanel-close").trigger("click");

        }
    });

}]);