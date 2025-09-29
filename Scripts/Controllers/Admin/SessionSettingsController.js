var profileData = localStorageService.get("userProfileData");
lssMvcApp.controllerProvider.register("SessionSettingsCtrl", ['$scope', '$controller',  'commonLssService', 'lssAPIFactory', function ($scope, $controller,  commonLssService, lssAPIFactory) {
    
    updateTokens();
 

    commonLssService.setTitle("Session Settings");

    $scope.SessionTimeout = getCurrentEnvData().SessionTimeout;
    $scope.TimeoutWarning = getCurrentEnvData().SessionTimeoutWarning;

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmName) != 'undefined')
            confirmLeavePage(event, $scope.frmName.$dirty, commonLssService.getTarget())
    });
    SetFocus('SessionTimeout', 1000, 1);
    $scope.saveTimeouts = function () {
        validator = $("#panelbar").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            if ($scope.TimeoutWarning >= $scope.SessionTimeout) {
                showLssNotification('', 'Warning time must be less than session time.', 'danger');
                return false;
            }
            if ($scope.TimeoutWarning <= 0 || $scope.SessionTimeout <= 0) {
                showLssNotification('', 'Values entered must be greater than 0.', 'danger');
                return false;
            }
         
            lssAPIFactory.lssAPIConnect('POST', timeoutAPI,
                {sessionTimeout: $scope.SessionTimeout, sessionTimeoutWarning: $scope.TimeoutWarning})
            .success(function (data) {
                var userProfileData = localStorageService.get(lsUsrPData);
                var envData = localStorageService.get(lsEnvData);
                var envIndex = -1;
                envData.filter(function (env, index) {
                    if (env.EnvID == userProfileData.EnvId) {
                        envIndex = index;
                        return true;
                    }
                    return false;
                });
                envData[envIndex].SessionTimeout = $scope.SessionTimeout;
                envData[envIndex].SessionTimeoutWarning = $scope.TimeoutWarning;
                localStorageService.add(lsEnvData, envData);
                initSession($scope.SessionTimeout, $scope.TimeoutWarning);

                showLssNotification('', 'Data saved successfully', 'success');
               
            }).error(function (data) {
                showLssNotification('', 'An error occurred: ' + data.Message, 'danger');
            });
        }
    }
   
    $('.inputnumber').keyup(function (e) {
        if (/\D/g.test(e.key)) {
            // Filter non-digits from input value.
            this.value = this.value.replace(/\D/g, '');
        }
    });

}]);
