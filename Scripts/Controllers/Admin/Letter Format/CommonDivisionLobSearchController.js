
lssMvcApp.controllerProvider.register("CommonDivisionLobSearchCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Common Division LOB Search");

    var profileData = localStorageService.get("userProfileData");

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.DivisionIdDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getNotificationLetterFormatDivisonIdAPI,
                    data: {
                        EnvId: profileData.EnvId,
                        EmpId: profileData.EmployeeId
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "DivisionID": 0, "Division": "All Divisions" });
                        options.success(result)
                        $('#DivisionIdDropDown').data("kendoDropDownList").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.DivisionIdDataBound = function (e) {
        var divisionIdCtrl = $("#DivisionIdDropDown").data("kendoDropDownList");

        divisionIdCtrl.select(function (dataItem) {
            return dataItem.DivisionID === $scope.commonObjectInfo.divisionID;
        });

        $('#DivisionIdDropDown').bind('change', $scope.DivisionIdDropDownOnChange);
        $('#DivisionIdDropDown').trigger('change');
        divisionIdCtrl.focus();
    }

    $scope.DivisionIdDropDownOnChange = function () {
        $scope.commonObjectInfo.divisionID = $('#DivisionIdDropDown').data("kendoDropDownList").value();
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getNotificationLetterFormatDivisionLOBsAPI,
                        data: {
                            Envid: profileData.EnvId,
                            DivId: $scope.commonObjectInfo.divisionID
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "LawFirmLOBTypeId": "", "LawFirmLOBTypeDesc": "All" });
                            options.success(result)
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }

        });

        $('#LOBDropDown').data("kendoDropDownList").setDataSource(dataSource);
        $('#LOBDropDown').data("kendoDropDownList").refresh();

        var dataSourceOfc = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                     $.ajax({
                        url: getDivisionOfficeAPI,
                        data: {
                            Envid: profileData.EnvId,
                            DivisionId: $scope.commonObjectInfo.divisionID,
                            Empid: localStorageService.get("userProfileData").EmployeeId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "Office": "All", "OfficeID": 0 });
                            options.success(result)
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }

        });
        $('#DOfficeDropDown').data("kendoDropDownList").setDataSource(dataSourceOfc);
        $('#DOfficeDropDown').data("kendoDropDownList").refresh();
    }

    $scope.LOBDropDownDataBound = function () {
        var lobCtrl = $("#LOBDropDown").data("kendoDropDownList");
        $('#LOBDropDown').bind('change', $scope.LOBDropDownOnChange);

        lobCtrl.select(function (dataItem) {
            return dataItem.LawFirmLOBTypeId === $scope.commonObjectInfo.divisonLOB;
        });

    }

    $scope.LOBDropDownOnChange = function () {
        $scope.commonObjectInfo.divisonLOB = $('#LOBDropDown').data("kendoDropDownList").value();

    }

    $scope.DOfficeDropDownDataBound = function () {
        var DivOfcCtrl = $("#DOfficeDropDown").data("kendoDropDownList");
        $('#DOfficeDropDown').bind('change', $scope.DivOfcDropDownOnChange);
        DivOfcCtrl.select(function (dataItem) {
            return dataItem.OfficeID === $scope.commonObjectInfo.divisonOffice;
        });

    }

    $scope.DivOfcDropDownOnChange = function () {
        $scope.commonObjectInfo.divisonOffice = $('#DOfficeDropDown').data("kendoDropDownList").value();
    };

    SetFocus('DivisionIdDropDown', 1000, 2);


}]);

