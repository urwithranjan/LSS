lssMvcApp.controllerProvider.register("MatterLawFirmListCtrl", ['$scope', '$timeout', '$controller', 'commonLssService', 'lssAPIFactory', function ($scope, $timeout, $controller, commonLssService, lssAPIFactory) {
    updateTokens();

    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        profileData = localStorageService.get("userProfileData");
        $scope.MatterId = localStorageService.get("_matterId");
        $scope.CurrentFirmId = 0;
        $scope.CurrentFirmName = '';
        $scope.AllowBilling = '';

        commonLssService.updateFieldSettingsWithMatterInfo("", "");
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.MatterLawfirmGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Invoice Documents Grid Export', 'MatterLawfirmGrid'));
        //TODO: Bring primary indicator and sort by primary ind and firm name
        $scope.MatterLawfirmGridOptions.dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetMatterFirmsAPI,
                        data: {
                            iEnvId: profileData.EnvId,
                            iMatterId: $scope.MatterId,
                        },
                        dataType: "json",
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        }
                    });
                }
            },
            pageSize: $scope.MatterLawfirmGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "FirmId",
                    fields: {
                        MatterId: { type: "number" },
                        FirmId: { type: "number", editable: false },
                        FirmName: { type: "string", editable: false },
                        PrimaryInd: { type: "string" },
                        isFirmExistsInvoices: { type: "number" },
                        isBillable: { type: "string", editable: true },
                        UnassignFirm: { editable: false }
                    }
                }
            }
        });

        $scope.MatterLawfirmGridOptions.dataBinding = function () {
            record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        }

        $scope.MatterLawfirmGridOptions.columns = [
            { title: "#", template: "#= ++record #", width: 10 },
            { field: "FirmId", title: "Firm ID", width: 25 },
            { field: "FirmName", title: $scope.Labels.FirmName, width: 150 },
            { field: "isBillable", title: 'Allow Billing', template: '<label class="form-control label-color-weight no-space-break" style="font-size: 11px; height: 26px; padding: 4px 10px; margin-bottom: -1px;">#:isBillable#</label>', editor: AllowOrDenyBillingEditor, width: "10%" }, 
            { field: "UnassignFirm", title: 'Unassign Firm', template: kendo.template($("#command-template-Delete").html()), width: 50 }
        ];

        $scope.MatterLawfirmGridOptions.selectable = true;
        $scope.MatterLawfirmGridOptions.editable = true;

        function AllowOrDenyBillingEditor(container, options) {
            $scope.CurrentFirmId = options.model.FirmId;
            $scope.CurrentFirmName = options.model.FirmName;
            $('<input data-text-field="isBillable" onchange="OnChangeApprovalInd(event);" data-value-field="isBillable" data-bind="value:' + options.field + '"/>')
                .appendTo(container).kendoDropDownList({ autoBind: false, dataSource: { data: [{ isBillable: "Y" }, { isBillable: "N" }] } });
        };

        //Get Complete List of Law Firms - START
        $scope.SearchLawFirmDataSource = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getVendorsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            compId: localStorageService.get("userProfileData").CompanyId,
                            compType: localStorageService.get("userProfileData").CompanyTypeCode
                        },
                        dataType: "json",
                        success: function (result) {
                            $('#LawFirmComboBox').data("kendoComboBox").select(0);
                            result.unshift({ "VendorId": "0", "VendorName": "Select a Law Firm to add" });
                            options.success(result);
                            $('#LawFirmComboBox').data("kendoComboBox").list.width("auto");
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        };
        //Get Complete List of Law Firms - END

        //Insert into matter_lawfirms table - START 
        $scope.addLawFirm = function () {
            var firmId = $("#LawFirmComboBox").val();
            if (firmId == null || firmId == 0) return false;

            $.ajax({
                url: InsertMatterFirmAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    iMatterId: $scope.MatterId,
                    iLawfirmId: firmId,
                    iEmpId: profileData.EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.MatterLawfirmGridOptions.dataSource.read();
                    $('#LawFirmComboBox').data("kendoComboBox").select(0);
                    //Duplicate warning message here
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                }
            });
        };
        //Insert into matter_lawfirms table - END

        OnChangeApprovalInd = function (event) {
            $scope.AllowBilling = event.target.value;

            $.ajax({
                url: AllowDenyBillingAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    iMatterId: $scope.MatterId,
                    iLawfirmId: $scope.CurrentFirmId,
                    iEmpId: profileData.EmployeeId,
                    AllowOrDenyBilling: $scope.AllowBilling
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    var message = '';
                    if ($scope.AllowBilling === 'N')
                        message = "Further billing is denied for Firm: " + $scope.CurrentFirmName + ' for Matter ID: ' + $scope.MatterId;
                    if ($scope.AllowBilling === 'Y')
                        message = "Billing is allowed now for Firm: " + $scope.CurrentFirmName + ' for Matter ID: ' + $scope.MatterId;

                    showLssNotification('', message, 'success');
                    $scope.MatterLawfirmGridOptions.dataSource.read();
                    $('#LawFirmComboBox').data("kendoComboBox").select(0);
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                }
            });
        };

        $scope.DeleteMatterFirmMulti = function (obj) {
            var data = obj.dataItem;
            if (data.isFirmExistsInvoices > 0) {
                bootbox.alert({
                    message: $scope.Labels.MATFM_InvoiceValidationMsg, title: "Information"
                });
            }
            else {
                bootbox.dialog({
                    message: $scope.Labels.MATFM_DeleteMsg,
                    title: $scope.Labels.MATFM_DeleteHeader,
                    buttons: {
                        Yes: {
                            label: $scope.Labels.MATFM_DeleteYesMsg,
                            callback: function () {
                                lssAPIFactory.lssAPIConnect('POST', deleteMatterFirmMultiAPI,
                                    {
                                        iEnvId: profileData.EnvId,
                                        iMatterId: data.MatterId,
                                        iLawfirmId: data.FirmId
                                    })
                                    .success(function (result) {
                                        showLssNotification('', $scope.Labels.DeleteSuccessMsg, 'success');
                                        $scope.MatterLawfirmGridOptions.dataSource.read();
                                    })
                                    .error(function (result) {
                                        alert(result);
                                    });
                            }
                        },
                        NO: {
                            label: $scope.Labels.MATFM_DeleteNoMsg
                        }
                    }
                });
            }
        }
    });
}]);