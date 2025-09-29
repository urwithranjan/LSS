
lssMvcApp.controllerProvider.register("MatterBulkTransferCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {

        commonLssService.setTitle("Matter Bulk Transfer");

        var profileData = localStorageService.get("userProfileData");

        //$scope.Labels = GetScreenLocalizationLabels("Maintenance");
        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.UserGroup = '';
        $scope.bulkDivisionSelectedItem = -1;
        $scope.bulkDivisionOfficeSelectedItem = -1;
        var operationType;
        var bulkWindow;

        $scope.OpenBulkMatterTransfer = function (actionType, wnd) {
            operationType = actionType;
            bulkWindow = wnd;
            //bulkWindow.refresh();
            $scope.bulkDivisionSelectedItem = -1;
            $scope.bulkDivisionOfficeSelectedItem = -1;

            switch (operationType) {
                case 'cRep':
                    $scope.UserGroup = 'Claim Rep';
                    $scope.Labels.DynLabel = $scope.Labels.ClaimLabelRep;
                    $scope.Labels.DynFrom = $scope.Labels.FromClaimRep;
                    $scope.Labels.DynTo = $scope.Labels.ToClaimRep;
                    $scope.Labels.NoClaimFound = $scope.Labels.NoClaimRepFound;
                    $scope.Labels.SameFromAndToClaim = $scope.Labels.SelectDifferentRep;
                    $scope.Labels.ProcessClaim = $scope.Labels.ProcessClaimRep;
                    $scope.Labels.ProcessClaimTo = $scope.Labels.ProcessClaimRepTo;
                    break;
                case 'cMan':
                    $scope.UserGroup = 'Claim Manager';
                    $scope.Labels.DynLabel = $scope.Labels.ClaimLabelMan;
                    $scope.Labels.DynFrom = $scope.Labels.FromClaimMan;
                    $scope.Labels.DynTo = $scope.Labels.ToClaimMan;
                    $scope.Labels.NoClaimFound = $scope.Labels.NoClaimManFound;
                    $scope.Labels.SameFromAndToClaim = $scope.Labels.SelectDifferentMan;
                    $scope.Labels.ProcessClaim = $scope.Labels.ProcessClaimMan;
                    $scope.Labels.ProcessClaimTo = $scope.Labels.ProcessClaimManTo;

                    break;
                case 'cSup':
                    $scope.UserGroup = 'Claim Supervisor';
                    $scope.Labels.DynLabel = $scope.Labels.ClaimLabelSup;
                    $scope.Labels.DynFrom = $scope.Labels.FromClaimSup;
                    $scope.Labels.DynTo = $scope.Labels.ToClaimSup;
                    $scope.Labels.NoClaimFound = $scope.Labels.NoClaimSupFound;
                    $scope.Labels.SameFromAndToClaim = $scope.Labels.SelectDifferentSup;
                    $scope.Labels.ProcessClaim = $scope.Labels.ProcessClaimSup;
                    $scope.Labels.ProcessClaimTo = $scope.Labels.ProcessClaimSupTo;
                    break;
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $.ajax({
                url: getBulkTransferDataAPI,
                data: {
                    envId: profileData.EnvId,
                    empId: profileData.EmployeeId,
                    sOfficeOnlyAccessInd: 'N',
                    divId: $scope.bulkDivisionSelectedItem,
                    divOffId: $scope.bulkDivisionOfficeSelectedItem,
                    compTypeCode: profileData.CompanyTypeCode,
                    userGrpCode: $scope.UserGroup
                },
                dataType: "json",
                success: function (result) {
                    if ((result.ClaimRepByParentCompanyInd == "Y") && !((result.filterTypeCd == "D") || (result.filterTypeCd == "O"))) {
                        result.DivisionData.unshift({ "DivisionID": "-1", "DivisionName": "All" });
                        $scope.bulkDivisionSelectedItem = 0;
                    }
                    $scope.sourceBulkDivision = new kendo.data.DataSource({
                        type: "json",
                        data: result.DivisionData
                    });
                    $scope.sourceBulkDivision.read();

                    if ((result.ClaimRepByParentCompanyInd == "Y") && !((result.filterTypeCd == "D") || (result.filterTypeCd == "O"))) {
                        result.DivisionOfficeData.unshift({ "DivisionOfficeID": "0", "DivisionOfficeName": "All" });
                        $scope.bulkDivisionOfficeSelectedItem = 0;
                    }
                    $scope.sourceBulkDivisionOffice = new kendo.data.DataSource({
                        type: "json",
                        data: result.DivisionOfficeData
                    });
                    $scope.sourceBulkDivisionOffice.read();

                    $scope.sourceClaim = new kendo.data.DataSource({
                        type: "json",
                        data: result.ClaimInfoData
                    });
                    $scope.sourceClaim.read();

                    $timeout($scope.PageContentLoaded);
                }
            });
        }

        $scope.PageContentLoaded = function () {
            $('#lblMatterTransferMsg').text($scope.Labels.MatterTransferMsg);
            $('#btnBlkCancelLabel').text($scope.Labels.Cancel);
            $('#btnBlkTransferLabel').text($scope.Labels.Transfer);

            $('#bulkDivLabel').text($scope.Labels.DivisionLbl);
            $('#bulkDivOfficeLabel').text($scope.Labels.DivisionOfficeLbl);
            $('#dynLabel').text($scope.Labels.DynLabel);
            $('#fromLabel').text($scope.Labels.DynFrom);
            $('#toLabel').text($scope.Labels.DynTo);

            $scope.bulkDivisionCtrl = $('#bulkDivision').data("kendoComboBox");
            if ($scope.bulkDivisionCtrl) {
                $scope.bulkDivisionCtrl.setDataSource($scope.sourceBulkDivision);

                $scope.bulkDivisionCtrl.bind('change', $scope.BulkDivisionComboBoxOnChange);
                $scope.bulkDivisionCtrl.bind('select', $scope.BulkDivisionComboBoxOnSelect);
            }

            $scope.bulkDivisionOfficeCtrl = $('#bulkDivisionOffice').data("kendoComboBox");
            if ($scope.bulkDivisionOfficeCtrl) {
                $scope.bulkDivisionOfficeCtrl.setDataSource($scope.sourceBulkDivisionOffice);

                $scope.bulkDivisionOfficeCtrl.bind('change', $scope.BulkDivisionOfficeComboBoxOnChange);
                $scope.bulkDivisionOfficeCtrl.bind('select', $scope.BulkDivisionOfficeComboBoxOnSelect);
            }

            $scope.fromClaimCtrl = $('#fromClaim').data("kendoComboBox");
            if ($scope.fromClaimCtrl) {
                $scope.fromClaimCtrl.setDataSource($scope.sourceClaim);

                $scope.fromClaimCtrl.bind('select', $scope.FromClaimComboBoxOnSelect);
            }

            $scope.toClaimCtrl = $('#toClaim').data("kendoComboBox");
            if ($scope.toClaimCtrl) {
                $scope.toClaimCtrl.setDataSource($scope.sourceClaim);

                $scope.toClaimCtrl.bind('select', $scope.ToClaimComboBoxOnSelect);
            }

            $scope.bulkTransferBtn = $('#btnBlkTransfer').data("kendoButton");
            $scope.bulkTransferBtn.bind('click', $scope.BlkTransferMatter);

            $scope.bulkCancelBtn = $('#btnBlkCancel').data("kendoButton");
            $scope.bulkCancelBtn.bind('click', $scope.CloseBlkPopup);

            $scope.bulkDivisionCtrl.select(0);
            $scope.bulkDivisionSelectedItem = $scope.sourceBulkDivision.data()[$scope.bulkDivisionCtrl.selectedIndex].DivisionID;
            if ($scope.sourceBulkDivisionOffice.data().length == 0) {
                showLssNotification('', $scope.Labels.NoOfficeFound, 'An Error has Occurred');
                //bootbox.alert({
                //    message: $scope.Labels.NoOfficeFound,
                //    title: "An Error has Occurred"
                //});
            } else {
                $scope.bulkDivisionOfficeCtrl.select(0);
                $scope.bulkDivisionOfficeSelectedItem = $scope.sourceBulkDivisionOffice.data()[$scope.bulkDivisionOfficeCtrl.selectedIndex].DivisionOfficeID;
                if ($scope.sourceClaim.data().length == 0) {
                    showLssNotification('', $scope.Labels.NoClaimFound, 'An Error has Occurred');
                    //bootbox.alert({
                    //    message: $scope.Labels.NoClaimFound,
                    //    title: "An Error has Occurred"
                    //});
                } else {
                    $scope.fromClaimCtrl.select(0);
                    $scope.toClaimCtrl.select(0);
                    $scope.fromClaimSelectedItem = $scope.sourceClaim.data()[$scope.fromClaimCtrl.selectedIndex].EmployeeID;
                    $scope.toClaimSelectedItem = $scope.sourceClaim.data()[$scope.toClaimCtrl.selectedIndex].EmployeeID;
                }
            }
        }
     
        

        $scope.BulkDivisionComboBoxOnChange = function (e) {
            $.ajax({
                url: getBulkTransferDataAPI,
                data: {
                    envId: profileData.EnvId,
                    empId: profileData.EmployeeId,
                    sOfficeOnlyAccessInd: 'N',
                    divId: $scope.bulkDivisionSelectedItem,
                    divOffId: -1,
                    compTypeCode: profileData.CompanyTypeCode,
                    userGrpCode: $scope.UserGroup
                },
                dataType: "json",
                success: function (result) {
                    $scope.sourceBulkDivisionOffice = new kendo.data.DataSource({
                        type: "json",
                        data: result.DivisionOfficeData
                    });
                    if ($scope.bulkDivisionSelectedItem == -1) {
                        result.DivisionOfficeData.unshift({ "DivisionOfficeID": "0", "DivisionOfficeName": "All" });
                    }
                    $scope.sourceBulkDivisionOffice.read();
                    $scope.bulkDivisionOfficeCtrl.setDataSource($scope.sourceBulkDivisionOffice);
                    
                    if (result.DivisionOfficeData.length == 0) {
                        showLssNotification('', $scope.Labels.NoOfficeFound, 'An Error has Occurred');
                        //bootbox.alert({
                        //    message: $scope.Labels.NoOfficeFound,
                        //    title: "An Error has Occurred"
                        //});
                    }
                    
                    else {
                        $scope.bulkDivisionOfficeCtrl.select(0);
                        $scope.bulkDivisionOfficeSelectedItem = $scope.sourceBulkDivisionOffice.data()[$scope.bulkDivisionOfficeCtrl.selectedIndex].DivisionOfficeID;
                        $scope.bulkDivisionOfficeCtrl.trigger("change");
                    }
                }
            });
        }

        $scope.BulkDivisionComboBoxOnSelect = function (e) {
            $scope.bulkDivisionSelectedItem = this.dataItem(e.item.index()).DivisionID;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.BulkDivisionOfficeComboBoxOnChange = function (e) {
            $.ajax({
                url: getBulkTransferDataAPI,
                data: {
                    envId: profileData.EnvId,
                    empId: profileData.EmployeeId,
                    sOfficeOnlyAccessInd: 'N',
                    divId: $scope.bulkDivisionSelectedItem,
                    divOffId: $scope.bulkDivisionOfficeSelectedItem,
                    compTypeCode: profileData.CompanyTypeCode,
                    userGrpCode: $scope.UserGroup
                },
                dataType: "json",
                success: function (result) {
                    $scope.sourceClaim = new kendo.data.DataSource({
                        type: "json",
                        data: result.ClaimInfoData
                    });
                    $scope.sourceClaim.read();
                    $scope.fromClaimCtrl.setDataSource($scope.sourceClaim);
                    $scope.toClaimCtrl.setDataSource($scope.sourceClaim);
                    if ($scope.bulkDivisionCtrl._prev != "") {
                        if (result.ClaimInfoData.length == 0) {
                            $scope.fromClaimCtrl.text(null);
                            $scope.toClaimCtrl.text(null);
                            showLssNotification('', $scope.Labels.NoClaimFound, 'An Error has Occurred');
                            //bootbox.alert({
                            //    message: $scope.Labels.NoClaimFound,
                            //    title: "An Error has Occurred"
                            //});
                        }
                        } else {
                        $scope.fromClaimCtrl.select(0);
                            $scope.toClaimCtrl.select(0);
                        $scope.fromClaimSelectedItem = $scope.sourceClaim.data()[$scope.fromClaimCtrl.selectedIndex].EmployeeID;
                        $scope.toClaimSelectedItem = $scope.sourceClaim.data()[$scope.toClaimCtrl.selectedIndex].EmployeeID;
                    }
                }
            });

        }

        $scope.BulkDivisionOfficeComboBoxOnSelect = function (e) {
            $scope.bulkDivisionOfficeSelectedItem = this.dataItem(e.item.index()).DivisionOfficeID;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.FromClaimComboBoxOnSelect = function (e) {
            $scope.fromClaimSelectedItem = this.dataItem(e.item.index()).EmployeeID;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.ToClaimComboBoxOnSelect = function (e) {
            $scope.toClaimSelectedItem = this.dataItem(e.item.index()).EmployeeID;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $scope.BlkTransferMatter = function () {

            if ($scope.fromClaimSelectedItem == $scope.toClaimSelectedItem) {
                showLssNotification('', $scope.Labels.SameFromAndToClaim, 'Warning');
                //bootbox.alert({
                //    message: $scope.Labels.SameFromAndToClaim,
                //    title: "Warning"
                //});
            } else {
              
                bootbox.dialog({
                    message: $scope.Labels.ProcessClaim + " " + $scope.fromClaimCtrl.text() + " " + $scope.Labels.ProcessClaimTo + $scope.toClaimCtrl.text() + "?"+ $scope.Labels.ProcessClaimQuestion,
                    title: "",
                    buttons: {
                        Yes: {
                            label: "OK",
                            callback: function () {
                                $.ajax({
                                    url: matterBcrTransferAPI,
                                    data: {
                                        envId: profileData.EnvId,
                                        fromEmpId: $scope.fromClaimSelectedItem,
                                        toEmpId: $scope.toClaimSelectedItem,
                                    },
                                    dataType: "json",
                                    success: function (result) {
                                        var message = "Transfer Successful!" + " " + "From:" + $scope.toClaimCtrl.text() + " " + "Id" + $scope.fromClaimSelectedItem + " To:" + " " + $scope.fromClaimCtrl.text() + "Id:" + " " + $scope.toClaimSelectedItem;
                                        showLssNotification('', message, 'Operation Successful');
                                        //bootbox.alert({
                                        //    message: "Transfer Successful!" + " " + "From:" + $scope.toClaimCtrl.text() + " " +"Id" +$scope.fromClaimSelectedItem +  " To:"  + " "+ $scope.fromClaimCtrl.text() + "Id:" + " " + $scope.toClaimSelectedItem,
                                        //    title: "Operation Successful",
                                        //});

                                        bulkWindow.close();
                                    }
                                });
                            }
                        },
                        NO: {
                            label: "Cancel"
                        }
                    }
                });
            }
        }

        $scope.CloseBlkPopup = function () {
            bulkWindow.close();
        }
    });
}]);