lssMvcApp.controllerProvider.register("InvoiceUpdateCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Update");
    $scope.LabelsInv = commonLssService.getCurrentLabels();

    var InvIds;
    var window;
    var InvoiceUpdateValidator;
    var _envID = profileData.EnvId;
    var _empId = profileData.EmployeeId
    var SharedPct = null;
    var FirmInvoiceNo = null;
    var DTUInvoiceId = 0;
    var ismInvoiceId = "";
    $scope.InvUpdateOpen = function (invoiceIds, SelectedInvRow, wnd) {
        InvIds = invoiceIds;
        window = wnd;
        SharedPct = "";
        FirmInvoiceNo = SelectedInvRow.FirmInvoiceNo;
        ismInvoiceId = SelectedInvRow.IsmInvoiceId;
        $("#SharePercentage").kendoNumericTextBox({
            format: "#.##",
            decimals: 2,
            min: 0,
            //max:100,
            value: SharedPct,
        });

        $.ajax({
            url: getInvoiceDetailsAPI,
            data: {
                iEnvId: _envID,
                invoiceId: InvIds
            },
            dataType: "json",
            success: function (result) {
                if (result != null)
                    SharedPct = result[0].SharePercentage * 100;
                $("#SharePercentage").kendoNumericTextBox({
                    value: SharedPct,
                });
                SetFocus('SharePercentage', 1000, 3);
            }
        });
        $.ajax({
            url: isInvoiceExistinDTUAPI,
            data: {
                iEnvId: _envID,
                iInvoiceId: InvIds
            },
            dataType: "json",
            success: function (result) {
                DTUInvoiceId = result
            }
        });


        InvoiceUpdateValidator = $("#InvoiceUpdateDiv").kendoValidator({
            rules: {
                FirmInvoiceNumberRule: function (input) {
                    var isValid = true;
                    var FirmInvoiceNumberVal = $("#FirmInvoiceNumber").val();
                    if (input.is("[name=FirmInvoiceNumber]")) {
                        if (typeof FirmInvoiceNumberVal == null || FirmInvoiceNumberVal == "")
                            isValid = false;
                    }
                    return isValid;
                },
                SharePercentageRule: function (input) {
                    var isValid = true;
                    var SharePercentageVal = $("#SharePercentage").val();
                    if (input.is("[name=SharePercentage]")) {
                        if (typeof SharePercentageVal == null || SharePercentageVal == "" || (SharePercentageVal > 100))
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                SharePercentageRule: $scope.LabelsInv.SharePercentageMsg,
                FirmInvoiceNumberRule: $scope.LabelsInv.FirmInvoiceNumberMsg,
            }

        }).data("kendoValidator");


        $timeout($scope.PageContentLoaded);
    }

    $scope.PageContentLoaded = function () {
        $("#FirmInvoiceNumber").val(FirmInvoiceNo);
        $scope.invUpdateBtn = $('#btnUpdate').data("kendoButton");
        $scope.invUpdateBtn.unbind('click');
        $scope.invUpdateBtn.bind('click', $scope.UpdateInvoice);

        $scope.InvCancelBtn = $('#btnUCancel').data("kendoButton");
        $scope.InvCancelBtn.unbind('click');
        $scope.InvCancelBtn.bind('click', $scope.CloseInvPopup);
    }


    $scope.UpdateInvoiceData = function (UpdateKey) {
        var FirmInvoiceNo = $("#FirmInvoiceNumber").val();
        var SharedPct = $("#SharePercentage").val();
        $.ajax({
            url: UpdateInvoiceAPI,
            data: {
                iEnvId: _envID,
                invoiceId: InvIds,
                FirmInvoiceNo: FirmInvoiceNo,
                ismInvoiceId:ismInvoiceId,
                SharePct: SharedPct,
                iEmpId: _empId,
                key: UpdateKey
            },
            dataType: "json",
            success: function (result) {
                //showLssMessage($scope.LabelsInv.LegalSolutionsSuite, $scope.LabelsInv.OperationSuccessful);
                showLssNotification('', $scope.LabelsInv.OperationSuccessful, 'Success');
                $scope.mInvoiceGrid.dataSource.read();
                window.close();
            }
        });

    }

    $scope.UpdateInvoice = function () {
        var UpdateKey = 0;
        if (InvoiceUpdateValidator.validate()) {
            if (DTUInvoiceId > 0) {
                bootbox.dialog({
                    message: $scope.LabelsInv.DTUInvoiceConfirmMsg,
                    title: $scope.LabelsInv.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                UpdateKey = 1;
                                $scope.UpdateInvoiceData(UpdateKey);
                            }
                        },
                        NO: {
                            label: "No",
                            callback: function () {
                                $scope.UpdateInvoiceData(UpdateKey);
                            }
                        }
                    }
                });
            }
            else {
                $scope.UpdateInvoiceData(UpdateKey);
            }
        }
    }


    $scope.CloseInvPopup = function () {
        window.close();
    }


}]);