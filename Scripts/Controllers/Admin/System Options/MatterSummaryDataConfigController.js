lssMvcApp.controllerProvider.register("MatterSummaryDataConfigController", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    commonLssService.setTitle("Help Maintenance Permissions");
    var Empid = localStorageService.get("userProfileData").EmployeeId;
    var _envid = localStorageService.get("userProfileData").EnvId;
    var PageData = commonLssService.getLetterFormatState().obj;
    $scope.InvoiceRecapFormatId = PageData.InvoiceRecapFormatId;
    if ($scope.InvoiceRecapFormatId == 0)
        PageData.DivId = '-1';
    $scope.buttondest = ">>";
    $scope.buttonsrc = "<<";

    $scope.DivisionIdDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getNotificationLetterFormatDivisonIdAPI,
                    data: {
                        EnvId: _envid,
                        EmpId: Empid
                    },
                    dataType: "json",
                    success: function (result) {

                        result.unshift({ "DivisionID": 0, "Division": "All Divisions" });
                        //result.unshift({ "DivisionID": -1, "Division": "Please select a division" });
                        options.success(result);
                        $('#DivisionIdMDropDown').data("kendoDropDownList").list.width("auto");
                        $scope.GetListBoxData();
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.DivisionIdDataBound = function (e) {
        var divisionIdCtrl = $("#DivisionIdMDropDown").data("kendoDropDownList");

        divisionIdCtrl.select(function (dataItem) {
            return dataItem.DivisionID === PageData.DivId;
        });

        $('#DivisionIdMDropDown').bind('change', $scope.DivisionIdDropDownOnChange);
        $('#DivisionIdMDropDown').trigger('change');
        divisionIdCtrl.focus();
    }

    $scope.DivisionIdDropDownOnChange = function () {
        PageData.DivId = $('#DivisionIdMDropDown').data("kendoDropDownList").value();
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getNotificationLetterFormatDivisionLOBsAPI,
                        data: {
                            Envid: _envid,
                            DivId: PageData.DivId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "LawFirmLOBTypeId": "", "LawFirmLOBTypeDesc": "All" });
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }

        });

        $('#LOBMDropDown').data("kendoDropDownList").setDataSource(dataSource);
        $('#LOBMDropDown').data("kendoDropDownList").refresh();

        var dataSourceOfc = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getDivisionOfficeAPI,
                        data: {
                            Envid: _envid,
                            DivisionId: PageData.DivId,
                            Empid: localStorageService.get("userProfileData").EmployeeId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "Office": "All", "OfficeID": 0 });
                            options.success(result);
                            $scope.GetListBoxData();
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }

        });
        $('#DOMfficeDropDown').data("kendoDropDownList").setDataSource(dataSourceOfc);
        $('#DOMfficeDropDown').data("kendoDropDownList").refresh();
    }

    $scope.LOBDropDownDataBound = function () {
        var lobCtrl = $("#LOBMDropDown").data("kendoDropDownList");
        $('#LOBMDropDown').bind('change', $scope.LOBDropDownOnChange);

        lobCtrl.select(function (dataItem) {
            return dataItem.LawFirmLOBTypeId === PageData.LOBId;
        });

    }

    $scope.LOBDropDownOnChange = function () {
        PageData.LOBId = $('#LOBMDropDown').data("kendoDropDownList").value();

    }

    $scope.DOfficeDropDownDataBound = function () {
        var DivOfcCtrl = $("#DOMfficeDropDown").data("kendoDropDownList");
        $('#DOMfficeDropDown').bind('change', $scope.DivOfcDropDownOnChange);
        DivOfcCtrl.select(function (dataItem) {
            return dataItem.OfficeID === PageData.OfcId;
        });

    }
    
    $scope.DivOfcDropDownOnChange = function () {
        PageData.OfcId = $('#DOMfficeDropDown').data("kendoDropDownList").value();
    };
    $scope.GetListBoxData = function () {
        $scope.MainDataArray = [];
        $scope.MainDatapermission = [];
        $.ajax({
            url: getMatterSummaryLabelsAPI,
            dataType: "json",
            data: {
                Envid: _envid,
                divId: PageData.DivId,
                LobCd: PageData.LOBId == 'All' ? '' : PageData.LOBId,
                divOfcId: PageData.OfcId
            },
            async: false,
            cache: false,
            success: function (result) {
                var i = 0;
                var j = 0;
                console.log($scope.InvoiceRecapFormatId);
                angular.forEach(result.MatterSummaryDataPCVMList, function (value, key) {
                    $scope.MainDataArray.push({
                        ControlId: value.CONTROL_ID,
                        Name: value.NAME,
                        index: i
                    })
                    i = i + 1;
                });
                //$scope.$apply();
                angular.forEach(result.MatterSummaryDatapermissionVMList, function (value, key) {
                    $scope.MainDatapermission.push({
                        LabelName: value.LabelName,
                        LabelId: value.LabelId,
                        index: j
                    })
                    j = j + 1;

                });
                $scope.$apply();
                if (result.MatterSummaryDatapermissionVMList[0] != undefined)
                    $scope.InvoiceRecapFormatId = result.MatterSummaryDatapermissionVMList[0].MatterDataSummaryId;
            },
            error: function (result) {

            }
        });
    }
  
    $scope.movedata = function () {
        var select = document.getElementById('sourceid');
        var options = select && select.options;
        var opt;
        for (var i = 0, iLen = options.length; i < iLen; i++) {
            opt = options[i];
            if (opt.selected) {
                var filteredArray = $scope.MainDatapermission.filter(function (obj) {
                    return obj.LabelId == opt.id;
                });
                if (filteredArray.length == 0) {
                    $scope.MainDatapermission.push({
                        LabelName: opt.value,
                        LabelId: opt.id
                    })
                    $scope.MainDataArray = $scope.MainDataArray.filter(function (obj) {
                        return obj.ControlId !== opt.id;
                    });
                }
            }
        }
    }

    $scope.moveDataSource = function () {
        var select = document.getElementById('destid');
        var options = select && select.options;
        var opt;
        for (var i = 0, iLen = options.length; i < iLen; i++) {
            opt = options[i];
            if (opt.selected) {
                var filteredArray = $scope.MainDataArray.filter(function (obj) {
                    return obj.ControlId == opt.id;
                });
                if (filteredArray.length == 0) {
                    $scope.MainDataArray.push({
                        ControlId: opt.id,
                        Name: opt.value
                    })
                    $scope.MainDatapermission = $scope.MainDatapermission.filter(function (obj) {
                        return obj.LabelId !== opt.id;
                    });
                }
            }
        }
    }
    $scope.Save = function () {
        var divId = $("#DivisionIdMDropDown").val();
        var LobCd = $("#LOBMDropDown").val();
        var divOfcId = $("#DOMfficeDropDown").val();
        var result = Object.keys($scope.MainDatapermission).map(function (k) { return $scope.MainDatapermission[k].LabelId }).join(",");
        if (divId != -1 && divId != null) {
            $http({
                method: 'GET',
                cache: false,
                url: insertMatterSummaryOptionsAPI,
                params: {
                    Envid: _envid, permissionID: $scope.InvoiceRecapFormatId, AllData: result,
                    divId: divId, LobCd: LobCd, divOfcId: divOfcId
                }

            }).success(function (data) {
                if (data == -1) {
                    showLssNotification('', 'Duplicate data of division, Lob and Office is selected.', 'danger');
                    return;
                }                
                showLssNotification('', 'Data saved successfully', 'success');
                $scope.GetListBoxData();
                $scope.$apply();

            }).error(function (data) {
                console.log("Error" - data);
            });
        }
        else {
            showLssNotification('', 'Please select Division.', 'danger');
        }
    }
    $scope.close = function () {
        commonLssService.LetterPanelId = 'CommonLetterFormat';
        commonLssService.setLetterFormatState({});
        $("#footer").show();
    }
}]);
