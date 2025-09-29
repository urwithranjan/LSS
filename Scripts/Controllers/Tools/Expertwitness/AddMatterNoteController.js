lssMvcApp.controllerProvider.register("addmatternoteCtrl", ['$scope', '$controller', '$rootScope', 'commonLssService', '$timeout', function ($scope, $controller, $rootScope, commonLssService, $timeout) {
    updateTokens();
    var matters = localStorageService.get('matters');
    var subject = "Expert Note";
    var expertid = 0;
    $scope.notetext = "";
    var authorid = 1;
    $scope.Labels = commonLssService.getCurrentLabels();
    $.ajax({
        url: getMattersForAddNotesAPI,       
        type: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify({
            envId: localStorageService.get("userProfileData").EnvId,
            matters: matters

        }),
        dataType: "json",
        success: function (result) {
            $("#mattersCtrl").kendoComboBox({
                dataTextField: "MatterName",
                dataValueField: "MatterId",
                placeholder: "No Selecttion",
                dataSource:result
                
            });
        }

    });
    $scope.save = function () {
        var matterid = $('#mattersCtrl').data("kendoComboBox").value();
        if (matterid == "")
            matterid = 0;
        bootbox.dialog({
            message: $scope.Labels.noteaddconfirmmsg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: insertExpertWitnessNotesAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                matterid: matterid,
                                expertid: expertid,
                                Subject: subject,
                                Body: $scope.notetext,
                                AuthorId: authorid

                            },
                            dataType: "json",
                            success: function (result) {
                                
                                var flagforadd = localStorageService.get("flagforadd");
   
                                if (flagforadd == 'false') 
                                    $scope.$parent.getnoteslistview(true);
                                else
                                       $scope.$parent.getnoteslist(true);
                                    $rootScope.modalInstance.dismiss('cancel');
                               
                       
                              
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {
                    
                    }
                }
            }
        });

    };

    $scope.cancel = function () {
        $rootScope.modalInstance.dismiss('cancel');
    };
}]);