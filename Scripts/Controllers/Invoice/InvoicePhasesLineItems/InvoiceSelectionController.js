

lssMvcApp.controllerProvider.register("InvoiceSelectionCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Selection");

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var lstSelectedInvoices = localStorageService.get("InvoicelstForQAReview") !== null ? localStorageService.get("InvoicelstForQAReview") : localStorageService.get("selectedinvoices");
    var lockReviewerId = localStorageService.get("LockReviewerId") !== null ? localStorageService.get("LockReviewerId") : 0;
        
    $scope.Labels = commonLssService.getCurrentLabels();    

    $scope.InvoiceIds = new kendo.data.DataSource({
        schema: {
            model: {
                id: "id",
                InvoiceId: "InvoiceId"
            }
        }
    });
    $.each(lstSelectedInvoices.split(','), function (index, value) {
        var IdsObj;
        var idval = index + 1;
        IdsObj = JSON.parse('{"id":"' + idval + '", "InvoiceId":"' + value + '"}');
        $scope.InvoiceIds.fetch(function () {
            $scope.InvoiceIds.pushUpdate(IdsObj);
        })

    });

    listView = $("#listView").kendoListView({
        dataSource: $scope.InvoiceIds,
        template: kendo.template($("#lwTemplate").html())
    }).data("kendoListView");


    $scope.InvoiceSelectionSave = function () {
        var data = listView.dataSource.view();
        var checkboxes = $("#listView").find("input:checkbox:checked");
        var selectedTags = $.map(checkboxes, function (item) { return $(item).parent()[0].innerText.trim(); });
        if (selectedTags == "")
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.NoInvoiceSelectionMsg);
        else {
            $scope.SelectedInvIds = new kendo.data.DataSource({
                schema: {
                    model: {
                        id: "id",
                        InvoiceId: "InvoiceId"
                    }
                }
            });
            var InvIds;
            $.each(selectedTags.toString().split(','), function (index, value) {
                var IdsObj;
                var idval = index + 1;
                IdsObj = JSON.parse('{"id":"' + idval + '", "InvoiceId":"' + value + '"}');
                $scope.SelectedInvIds.fetch(function () {
                    $scope.SelectedInvIds.pushUpdate(IdsObj);
                })
            });
            $scope.SelectedInvIds.fetch(function () {
                InvIds = JSON.stringify(this.data());
            })

            setTimeout(function () {
                $.ajax({
                
                    url: SetQAReviewMilestoneAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        InvoiceId: InvIds,
                        szMileStone: 'RVW',
                        iEmpId: localStorageService.get("userProfileData").EmployeeId,
                        iLockId: lockReviewerId,
                        iAssEmpId: 0
                    },
                    dataType: "json",
                    success: function (result) {
                        window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                    }
                });
            }, 100);
        }

    }

    $scope.SelectionCancel = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    }


}]);