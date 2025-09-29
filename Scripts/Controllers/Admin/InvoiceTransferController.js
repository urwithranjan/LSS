
﻿lssMvcApp.controllerProvider.register("InvoiceTransferCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Transfer");

    var InvIds;
    var InvWindow;
    var InvoiceTransferValidator;
    var _envID = profileData.EnvId;
    var _companyTypeCode = profileData.CompanyTypeCode;
    var _companyId = profileData.CompanyId;
    var _empId = profileData.EmployeeId;
        $scope.LabelsInv = commonLssService.getCurrentLabels();

     $scope.InvTransferOpen = function (invoiceIds, SelectedInvRow, wnd) {
        $("#divShield").css('display', 'block');
        $("#btnInvTransfer").removeAttr("disabled");
        InvIds = invoiceIds;
        InvWindow = wnd;

        InvoiceMatterId = SelectedInvRow.MatterId;
        DivId = SelectedInvRow.DivisionId;
        DivOffId = SelectedInvRow.DivisionOfficeId;
        IsmInvId = SelectedInvRow.IsmInvoiceId;
        $scope.FirmId = SelectedInvRow.FirmId;
        $scope.FirmOfficeId = SelectedInvRow.FirmOfficeId;
        $scope.isLawFirmSet = false;
        $scope.isLawFirmOfficeSet = false;

        $scope.lawFirmDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: lawfirmAPI,
                        data: {
                            envID: _envID,
                            companyID: _companyId,
                            companyCode: _companyTypeCode
                        },
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            schema: {
                model: {
                    id: "LawFirmID",
                }
            }
        });

        $("#MatterId").val('Loading..');
        $scope.LawFirmCtrl = $("#LawFirmComboBox").kendoComboBox({
            placeholder: 'Type to filter firms...',
            dataTextField: 'LawFirm',
            minLength: 1,
            highlightFirst: true,
            dataSource: $scope.lawFirmDataSource,
            animation: false,
            select: $scope.LawFirmComboBoxOnSelect,
            change: $scope.LawFirmComboBoxOnChange,
            dataBound: function (e) {
                if (!$scope.isLawFirmSet) {
                    $scope.isLawFirmSet = true;
                    var lawfirm = $scope.lawFirmDataSource.get($scope.FirmId);

                    this.search(lawfirm.LawFirm);
                    this.select(this.ul.children().eq(0));
                    this.close();
                    this.trigger("change");
                }
            },
            ngDisabled: $scope.disableLawfirm,
            filtering: function (e) {
               var filter = e.filter;

                if (!filter.value) {
                    //prevent filtering if the filter does not value
                    e.preventDefault();
                    this.close();
                }
            }
        }).data("kendoComboBox");
        $scope.LawFirmCtrl.value("");
        $scope.lawFirmDataSource.read();

        $('#LFOfficeComboBox').data("kendoComboBox").setDataSource();
        $('#LFOfficeComboBox').data("kendoComboBox").value("");


        InvoiceTransferValidator = $("#InvoiceTransferDiv").kendoValidator({
            rules: {
                MatterIdRule: function (input) {
                    var isValid = true;
                    var MatterIdVal = $("#MatterId").val();
                    if (input.is("[name=MatterId]")) {
                        if (typeof MatterIdVal == null || MatterIdVal == "")
                            isValid = false;
                        else
                            if (isNaN(MatterIdVal) && angular.isNumber(+MatterIdVal)) isValid = false;
                    }
                    return isValid;
                },
                LawFirmRule: function (input) {
                    var isValid = true;
                    var LawFirmComboBoxVal = $('#LawFirmComboBox').data("kendoComboBox").value();
                    if (input.is("[name=LawFirmComboBox]")) {
                        if (typeof LawFirmComboBoxVal == null || LawFirmComboBoxVal == "" || LawFirmComboBoxVal == "0")
                            isValid = false;
                    }
                    return isValid;
                },
                LFOfficeRule: function (input) {
                    var isValid = true;
                    var LFOfficeComboBoxVal = $('#LFOfficeComboBox').data("kendoComboBox").value();
                    if (input.is("[name=LFOfficeComboBox]")) {
                        if (typeof LFOfficeComboBoxVal == null || LFOfficeComboBoxVal == "" || LFOfficeComboBoxVal == "0")
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                MatterIdRule: $scope.LabelsInv.MatterIdMsg,
                LawFirmRule: $scope.LabelsInv.LawFirmMsg,
                LFOfficeRule: $scope.LabelsInv.LawFirmOfficeMsg
            }

        }).data("kendoValidator");


        $.ajax({
            url: lawfirmAPI,
            data: {
                envID: _envID,
                companyID: _companyId,
                companyCode: _companyTypeCode
            },
            dataType: "json",
            success: function (result) {
                $scope.sourceLawFirms = new kendo.data.DataSource({
                    type: "json",
                    data: result
                });
                $scope.sourceLawFirms.read();
                $timeout($scope.PageContentLoaded);
            }
        });

        $timeout($scope.PageContentLoaded);
    }

    $scope.PageContentLoaded = function () {

        $("#MatterId").val(InvoiceMatterId);
        $scope.LawFirmCtrl = $('#LawFirmComboBox').data("kendoComboBox");
        if ($scope.LawFirmCtrl) {
            $scope.LawFirmCtrl.setDataSource($scope.sourceLawFirms);
            $scope.LawFirmCtrl.select(function (dataItem) {
                return dataItem.LawFirmID === $scope.FirmId;
            });
            $scope.LawFirmCtrl.bind('change', $scope.LawFirmComboBoxOnChange);
            $scope.LawFirmCtrl.bind('select', $scope.LawFirmComboBoxOnSelect);
        }
        $scope.LawFirmComboBoxOnChange();

        $scope.invTransferBtn = $('#btnInvTransfer').data("kendoButton");
        $scope.invTransferBtn.unbind('click');
        $scope.invTransferBtn.bind('click', $scope.TransferInvoice);

        $scope.InvCancelBtn = $('#btnTCancel').data("kendoButton");
        $scope.InvCancelBtn.unbind('click');
        $scope.InvCancelBtn.bind('click', $scope.CloseInvPopup);
        $("#divShield").css("display", "none");
        $("#divShield").hide();
    }
    $scope.LawFirmComboBoxOnSelect = function (e) {
        $scope.FirmId = this.dataItem(e.item.index()).LawFirmID;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    $scope.LawFirmComboBoxOnChange = function (e) {

        var lawFirmComboBox = $('#LawFirmComboBox').data("kendoComboBox");
        var companyID = $scope.FirmId;
        if (companyID == '') {
            //lawFirmComboBox.unbind("dataBound");
            //lawFirmComboBox.bind("dataBound", $scope.lawFirmCtrlDataBound);
            //lawFirmComboBox.trigger("dataBound");
        } else if (companyID == 0 || lawFirmComboBox.value()=='') {
            $('#LFOfficeComboBox').data("kendoComboBox").setDataSource();
            $('#LFOfficeComboBox').data("kendoComboBox").dataSource.add({
                Office: "Must Select Law Firm First", OfficeID: "0"
            });
            $('#LFOfficeComboBox').data("kendoComboBox").select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: lawfirmOfficeAPI,
                            data: {
                                EnvID: _envID,
                                DivID: $scope.FirmId,
                                EmpCode: _empId
                            },
                            dataType: "json",
                            success: function (result) {
                                result.unshift({ "OfficeID": "0", "Office": "No Selection" });
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }
            });
            $scope.LFOfficeComboBoxCtrl = $('#LFOfficeComboBox').data("kendoComboBox");
            $scope.LFOfficeComboBoxCtrl.setDataSource(dataSource);
            dataSource.read();
            $scope.LFOfficeComboBoxCtrl.refresh();
            $scope.LFOfficeComboBoxCtrl.input.attr("placeholder", "No Selection");
            $scope.LFOfficeComboBoxCtrl.value("");
            $scope.LFOfficeComboBoxCtrl.unbind('select');
            $scope.LFOfficeComboBoxCtrl.bind('select', $scope.LFOfficeComboBoxOnSelect);
            $scope.LFOfficeComboBoxCtrl.unbind('dataBound');
            $scope.LFOfficeComboBoxCtrl.bind('dataBound', function (e) {
                if (!$scope.isLawFirmOfficeSet) {
                    $scope.LFOfficeComboBoxCtrl.select(function (dataItem) {
                        return dataItem.OfficeID === $scope.FirmOfficeId.toString();
                    });
                }
            });
        }
    }

    $scope.LFOfficeComboBoxOnSelect = function (e) {
        $scope.isLawFirmOfficeSet = true;
        $scope.FirmOfficeId = this.dataItem(e.item.index()).OfficeID;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

    $scope.TransferInvoice = function () {      
        $("#btnInvTransfer").attr("disabled", "disabled")
        //$scope.FirmId = SelectedInvRow.FirmId;
        //$scope.FirmOfficeId = SelectedInvRow.FirmOfficeId;
        InvoiceMatterId = $("#MatterId").val();
        if (InvoiceTransferValidator.validate()) {
            $.ajax({
                url: InvoiceTransferAPI,
                data: {
                    iEnvId: _envID,
                    invoiceId: InvIds,
                    matterId: InvoiceMatterId,
                    divisionId: DivId,
                    divisionOfficeId: DivOffId,
                    iFirmId: $scope.FirmId,
                    iFirmOfficeId: $scope.FirmOfficeId,
                    empId: _empId,
                    iIsmInvoiceId: IsmInvId
                },
                dataType: "json",
                success: function (result) {
                    if (result === 'Success') {
                        //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.OperationSuccessful);
                        showLssNotification('', $scope.LabelsInv.OperationSuccessful, 'Success');
                        $scope.mInvoiceGrid.dataSource.read();
                    }
                    else {
                        //showLssMessage('Warning', result);
                        showLssNotification('', result, 'Warning');
                    }
                    InvWindow.close();
                }
            });
        }
    }

    $scope.CloseInvPopup = function () {
        InvWindow.close();
        $("#divShield").show();
        $("#divShield").css('display', 'None');
    }


}]);