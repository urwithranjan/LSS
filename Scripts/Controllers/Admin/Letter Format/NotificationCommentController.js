lssMvcApp.controllerProvider.register("NotificationCommentCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Notification Comment");

    var profileData = localStorageService.get("userProfileData");
    $scope.Labels = commonLssService.getCurrentLabels();

    onload();

    $scope.NotificationComments = '';
    $scope.AddnUpdatelabel = $scope.Labels.NotificationCommentAdd;
    $scope.btnDeleteDisabled = true;

    $scope.Letterobj = commonLssService.getLetterFormatState().obj;

    function onload() {

        $.ajax({
            url: getNotificationLetterCommentsAPI,
            data: {
                iEnvId: profileData.EnvId,
                EmpId: profileData.EmployeeId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                result.unshift({ 'commentId': 0, 'complianceCode': '', 'comment': '' });
                $scope.CommentData = result;
                $scope.data = {
                    availableOptions: $scope.CommentData,
                    selectedOption: { 'commentId': 0, 'complianceCode': '', 'comment': '' } //This sets the default value of the select in the ui   
                };
                $scope.NotificationComments = "";
            }
        });
        $scope.AddnUpdatelabel = $scope.Labels.NotificationCommentAdd;
        $scope.btnDeleteDisabled = true;
    }

    $scope.Cancel = function () {
        commonLssService.LetterPanelId = 'EditNotificationFormat';
        commonLssService.setLetterFormatState({ obj: $scope.Letterobj });
    }


    $scope.AddComment = function () {
        if ($scope.NotificationComments.trim() === "")
        {
            bootbox.alert({ message: $scope.Labels.NotificationCommentNotifyCommentReq, title: "Alert" });
            return;
        }

        $.ajax({
            url: updateNoticeLetterCommentAPI,
            data: {
                iEnvId: profileData.EnvId,
                commentId: $scope.data.selectedOption.commentId,
                comment: $scope.NotificationComments,
                sEmployeeID: profileData.EmployeeId
            },
            async: false,
            success: function (xhr, status) {
                bootbox.alert({ message: $scope.Labels.NotificationCommentSaveMsg, title: "Info" });
                onload();
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }


            }
            , error: function () {
            }
        });



    }

    $scope.DeleteComment = function () {
        
        bootbox.dialog({
            message: $scope.Labels.NotificationCommentDeleteMsg + $scope.data.selectedOption.comment + $scope.Labels.NotificationCommentDeleteMsg1,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteNoticeLetterCommentAPI,
                            data: {
                                iEnvId: profileData.EnvId,
                                commentId: $scope.data.selectedOption.commentId,
                            },
                            async: false,
                            success: function (xhr, status) {
                                //bootbox.alert({ message: $scope.Labels.NotificationCommentDeleteMsg, title: "Info" });
                                onload();
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }


                            }
                             , error: function () {
                                 //bootbox.dialog({ message: $scope.Labels.ClaimSplitSaveError, title: "Info" });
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
       

    }

    $scope.notificationCommentChange = function () {
        $scope.NotificationComments = $scope.data.selectedOption.comment;

        if ($scope.data.selectedOption.commentId === 0) {
            $scope.AddnUpdatelabel = $scope.Labels.NotificationCommentAdd;
            $scope.btnDeleteDisabled = true;
        }
        else {
            $scope.AddnUpdatelabel = $scope.Labels.NotificationCommentUpdate;
            $scope.btnDeleteDisabled = false;
        }

    }

}]);