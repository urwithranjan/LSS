lssMvcApp.controllerProvider.register("InvoiceFinalizationCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Finalization");
    $scope.LabelsInv = commonLssService.getCurrentLabels();

    var InvIds;
    var window;
    var PhaseFrom;
    var DivId;
    var _envID = profileData.EnvId;
    var _companyId = profileData.CompanyId;
    var _empId = profileData.EmployeeId
    var _selectedType;

    $scope.InvFinalizationOpen = function (invoiceIds, SelectedInvRow, wnd) {
        InvIds = invoiceIds;
        window = wnd;
        PhaseFrom = SelectedInvRow.CurrentMilestone;
        DivId = SelectedInvRow.DivisionId;
        $scope.LabelsInv = commonLssService.getCurrentLabels();
        $.ajax({
            url: getInvoiceFinalizedTypesAPI,
            data: {
                envID: _envID,
                companyID: _companyId,
                invoiceId: InvIds,
                divisionId: DivId
            },
            dataType: "json",
            success: function (result) {
                $scope.sourceFinalizedTypes = new kendo.data.DataSource({
                    type: "json",
                    data: result
                });
                $scope.sourceFinalizedTypes.read();

                $timeout($scope.PageContentLoaded);
            }
        });
    }

    $scope.PageContentLoaded = function () {

        $("#lstFinalizationTypes").kendoListView({
            dataSource: $scope.sourceFinalizedTypes,
            selectable: true,
            change: onChange,
            template: "<div>#:InvoiceSearchCriteriaDesc#</div>"
        });

        if ($scope.invUpdateBtn) {
            $scope.invUpdateBtn.unbind("click");
            $scope.InvCancelBtn.unbind("click");
        }

        $scope.invUpdateBtn = $('#btnFinalized').data("kendoButton");
        $scope.invUpdateBtn.bind('click', $scope.FinalizedInvoice);

        $scope.InvCancelBtn = $('#btnFCancel').data("kendoButton");
        $scope.InvCancelBtn.bind('click', $scope.CloseInvPopup);
    }

    function onChange() {
        var data = $scope.sourceFinalizedTypes.view(),
            selected = $.map(this.select(), function (item) {
                _selectedType = data[$(item).index()];
            });
    }


    $scope.FinalizedInvoice = function () {
        if (typeof _selectedType === 'undefined') {
            showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.PhaseSelectMsg);
        }
        else {
            var PhaseTo;
            switch (_selectedType.InvoiceSearchCriteriaID) {
                case '1':
                    PhaseTo = 'ANA';
                    break;
                case '2':
                    PhaseTo = 'NOT';
                    break;
                case '3':
                    PhaseTo = 'RES';
                    break;
                case '4':
                    if (PhaseFrom == 'FIN') {
                        PhaseFrom = 'COM';
                        PhaseTo = 'FIN';
                    }                    
                    break;
            }

            $.ajax({
                url: InvoiceFinalizationAPI,
                data: {
                    iEnvId: _envID,
                    invoiceId: InvIds,
                    sPhaseFrom: PhaseFrom,
                    sPhaseTo: PhaseTo,
                    empId: _empId
                },
                dataType: "json",
                success: function (result) {
                    switch (result) {
                        case -1:
                            //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.CancelFinalizedError1);
                            showLssNotification('', $scope.LabelsInv.CancelFinalizedError1, 'Success');
                            break;
                        case -2:
                            //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.CancelFinalizedError2);
                            showLssNotification('', $scope.LabelsInv.CancelFinalizedError2, 'Success');
                            break;
                        case -3:
                            //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.CancelFinalizedError3);
                            showLssNotification('', $scope.LabelsInv.CancelFinalizedError3, 'Success');
                            break;
                        case 0:
                            //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.InvoiceResetOperationSuccessfullMsg);
                            showLssNotification('', $scope.LabelsInv.InvoiceResetOperationSuccessfullMsg, 'Success');
                            break;
                    }
                    $scope.lstFinaliTypesCtrl = $('#lstFinalizationTypes').data("kendoListView");
                    $scope.lstFinaliTypesCtrl.clearSelection();
                    _selectedType = null;
                    $scope.mInvoiceGrid.dataSource.read();
                    window.close();
                }
            });
        }
    }

    $scope.CloseInvPopup = function () {
        window.close();
    }
}]);