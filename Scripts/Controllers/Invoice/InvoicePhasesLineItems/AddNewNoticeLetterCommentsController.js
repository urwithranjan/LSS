lssMvcApp.controllerProvider.register("AddNoticeLetterCommentControllerCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', function ($scope, $sce, $timeout, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Add custome comment");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmAddcustomeComment) != 'undefined')
            confirmLeavePage(event, $scope.frmAddcustomeComment.$dirty, commonLssService.getTarget())
    });
    var params = commonLssService.getPopupParameters();
    $scope.CommentType = params.CommentType;
    var _empid = localStorageService.get("userProfileData").EmployeeId;
    var EnvId = localStorageService.get("userProfileData").EnvId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var Comment = "";
    
    $scope.SaveNoticeLettercomment = function ($event) {
        Comment = $("#noticelettertext").val().replace(/\n+/g, ' ');
        if ($("#noticelettertext").val() == '') {
            showLssNotification('', 'Comment Is Required', 'Error');
        }
        else {

            $.ajax({
                url: InsertNoticeLetterCommentAPI,
                data: {
                    envId: EnvId,
                    Comment: Comment,
                    CommentTypeCd: $scope.CommentType,
                    UserName: _empid
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    debugger
                    if (result == -1) {
                        showLssNotification('', 'Comment is Already Present in the system', 'Error');
                    }

                    else {
                        debugger
                        showLssNotification('', 'Successfully added to the system', 'Success');
                        $("#noticelettertext").val("");
                    }

                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                    $("#noticelettertext").val("");
                    showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);

                }
            });

            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
            $scope.NoticeDatasource.read();
        }
    }
}]);