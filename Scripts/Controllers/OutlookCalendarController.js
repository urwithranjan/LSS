lssMvcApp.controllerProvider.register("OutlookCalCtrl", ['$scope', '$compile', 'commonLssService', function ($scope, $compile, commonLssService) {
    updateTokens();
    if (commonLssService.isPopupOpen()) {        
        var params = commonLssService.getPopupParameters();
        $scope.authtoken = params.authtoken.toString();
        $scope.eventId = params.eventId;
        $scope.onClickSyncEvent = function ($event) {   
            $("#btnSave").prop('disabled', true);
            $.ajax({
                url: OutlookEventSync,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    iEventId: $scope.eventId,
                    authtoken: $scope.authtoken,
                    action: 'add'
                },
                dataType: "json",
                type: "POST",
                async: true,
                success: function (result) {  
                    $("#btnSave").prop('disabled', false);
                    showLssNotification('', 'Event has been sync successfully', 'success');                     
                    $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close(); 
                },
                error: function (result) {
                    $("#btnSave").prop('disabled', false);
                    console.log(result);
                }
            });
        }
    }
}]);