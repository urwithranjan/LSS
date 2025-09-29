
lssMvcApp.controllerProvider.register("MatterTransferCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    //$scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Matter Transfer");

        var profileData = localStorageService.get("userProfileData");

        //$scope.Labels = GetScreenLocalizationLabels("Maintenance");
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.MatterTransferredForReporting = "Matter being transferred for reporting. Please Wait";
        $scope.MatterTransferredSuccess = "Matter is transferred successfully.";

        var mattId;
        var window;

        $scope.OpenMatterTransfer = function (matterId, wnd) {
            mattId = matterId;
            window = wnd;

            $.ajax({
                url: getTransferDataAPI,
                data: {
                    envId: profileData.EnvId,
                    matterId: mattId,
                    empId: profileData.EmployeeId
                },
                dataType: "json",
                success: function (result) {
                    $scope.sourceDivision = new kendo.data.DataSource({
                        type: "json",
                        data: result.DivisionData
                    });
                    $scope.sourceDivision.read();
                    $scope.divisionSelectedItem = result.SelectedDivisionId;

                    $scope.sourceDivisionOffice = new kendo.data.DataSource({
                        type: "json",
                        data: result.DivisionOfficeData
                    });
                    $scope.sourceDivisionOffice.read();
                    $scope.divisionOfficeSelectedItem = result.SelectedDivisionOfficeId;

                    $timeout($scope.PageContentLoaded);
                }
            });
        }

        $scope.PageContentLoaded = function () {
            $('#lblDivision').text($scope.Labels.DivisionLbl);
            $('#lblDivisionOffice').text($scope.Labels.DivisionOfficeLbl);
            $('#lblMatterTransferMsg').text($scope.Labels.MatterTransferMsg);

            $scope.divisionCtrl = $('#division').data("kendoComboBox");
            if ($scope.divisionCtrl) {
                $scope.divisionCtrl.setDataSource($scope.sourceDivision);
                $scope.divisionCtrl.select(function (dataItem) {
                    return dataItem.DivisionID === $scope.divisionSelectedItem;
                });
                $scope.divisionCtrl.bind('change', $scope.DivisionComboBoxOnChange);
                $scope.divisionCtrl.bind('select', $scope.DivisionComboBoxOnSelect);
            }

            $scope.divisionOfficeCtrl = $('#divisionOffice').data("kendoComboBox");
            if ($scope.divisionOfficeCtrl) {
                $scope.divisionOfficeCtrl.setDataSource($scope.sourceDivisionOffice);
                $scope.divisionOfficeCtrl.select(function (dataItem) {
                    return dataItem.DivisionOfficeID == $scope.divisionOfficeSelectedItem;
                });
                $scope.divisionOfficeCtrl.bind('select', $scope.DivisionOfficeComboBoxOnSelect);
            }

            $scope.transferBtn = $('#btnTransfer').data("kendoButton");
            $scope.transferBtn.unbind('click', $scope.TransferMatter);
            $scope.transferBtn.bind('click', $scope.TransferMatter);

            $scope.cancelBtn = $('#btnCancel').data("kendoButton");
            $scope.cancelBtn.bind('click', $scope.ClosePopup);
        }

        $scope.DivisionComboBoxOnChange = function (e) {

            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: {
                        url: getDivisionOfficesDataAPI,
                        data: {
                            envId: profileData.EnvId,
                            divisionId: $scope.divisionSelectedItem,
                            empId: profileData.EmployeeId
                        }
                    }
                }
            });
            $scope.divisionOfficeCtrl.setDataSource(dataSource);
            $('#divisionOffice').data("kendoComboBox").text(null);
            $('#divisionOffice').data("kendoComboBox").refresh();

        }

        $scope.DivisionComboBoxOnSelect = function (e) {
            $scope.divisionSelectedItem = this.dataItem(e.item.index()).DivisionID;
            $('#division').data("kendoComboBox").focus();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.DivisionOfficeComboBoxOnSelect = function (e) {
            $scope.divisionOfficeSelectedItem = this.dataItem(e.item.index()).DivisionOfficeID;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.TransferMatter = function () {
            $.ajax({
                url: matterTransferAPI,
                data: {
                    envId: profileData.EnvId,
                    matterId: mattId,
                    divisionId: $scope.divisionSelectedItem,
                    divisionOfficeId: $scope.divisionOfficeSelectedItem,
                    empId: profileData.EmployeeId
                },
                dataType: "json",
                success: function (result) {
                    switch (result) {
                        case -50:
                            if ($scope.Labels.MatterTransferredForReporting !== undefined)
                                $scope.MatterTransferredForReporting = $scope.Labels.MatterTransferredForReporting;

                            //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.MatterTransferredForReporting);
                            showLssNotification('', $scope.MatterTransferredForReporting, 'Success');
                            window.close();
                            break;
                        case 0:
                            if ($scope.Labels.MatterTransferredSuccess !== undefined)
                                $scope.MatterTransferredSuccess = $scope.Labels.MatterTransferredSuccess;

                            //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.MatterTransferredSuccess);
                            showLssNotification('', $scope.MatterTransferredSuccess, 'Success');
                            window.close();
                            break;
                        default:
                            window.close();
                            break;
                    }
                }
            });
        }

        $scope.ClosePopup = function () {
            window.close();
        }
    //});
}]);