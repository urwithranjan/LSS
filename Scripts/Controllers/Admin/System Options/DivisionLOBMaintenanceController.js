lssMvcApp.controllerProvider.register("DivLOBMaintenanceCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Division LOB Maintenance");
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    $scope.Label = commonLssService.getCurrentLabels();
    $('#lblDivision').text($scope.Label.lblDivision);
    $('#lblLOB').text($scope.Label.lblLOB);
    $('#btndeleteall').attr('title', $scope.Label.Delete);
    $scope.Save = $scope.Label.Save;
    $scope.Delete = $scope.Label.Delete;

    $scope.sourceDivision = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getalldivision,
                    data: {
                        envId: EnvId,
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        var Division = $("#divisionComboBox").data("kendoComboBox");
                        Division.select(0);
                        $('#divisionComboBox').data("kendoComboBox").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };


    $scope.sourceLineOfBusiness = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getalllobcodes,
                    data: {
                        envId: EnvId,
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        var LOBComb = $("#LineOfBusinessdivisionComboBox").data("kendoComboBox");
                        LOBComb.select(0);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };


    $scope.divLOBGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Division Line Of Business Maintenance Grid Export', 'divLOBGrid'));
    $scope.divLOBDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getlobdata,
                    dataType: "json",
                    data: {
                        envId: EnvId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            }
        },
        pageSize: $scope.divLOBGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "DivLOBId",
            }
        }
    });


    $scope.divLOBGridOptions.dataSource = $scope.divLOBDataSource;
    $scope.divLOBGridOptions.autobind = true;
    $scope.divLOBGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.divLOBGridOptions.columns = [
                { template: '<input type="checkbox" id="#:DivLOBId#" class="checkbox"></input>', width: '2%' },
                { field: "DivLOBId", title: $scope.Label.LOBId, attributes: { "class": "textalignright" }, width: '8%' },
                { field: "CompanyName", title: $scope.Label.lblDivision, width: '55%' },
                { field: "LOBDesc", title: $scope.Label.lblLOB, width: '30%' },                        
                { command: [{ name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteitem }], title: $scope.Label.Delete, width: "5%", menu: false }
    ];

    $scope.divLOBGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Division Line Of Business Maintenance Gird Export', 'divLOBGrid');
        $("#divLOBGrid .k-grid-content").on("click", ".checkbox", selectRow);
    }

    $scope.AddDivLOB = function () {
        var ComboBoxLOBValue = $('#LineOfBusinessdivisionComboBox').data('kendoComboBox').value()
        var ComboBoxDivisionValue = $('#divisionComboBox').data('kendoComboBox').value()
        LOBValue = ComboBoxLOBValue === undefined ? '' : ComboBoxLOBValue;
        DivisionValue = ComboBoxDivisionValue === undefined ? '' : ComboBoxDivisionValue;
        var flag = true;
        var IsAlreadyexists = false;
        var message = $scope.Label.Msg1 + '<br />' + '<br />';

        if (LOBValue == '') {
            message = message + "" + "\u2022 " + $scope.Label.Msg2 + "" + '<br />'

            flag = false;
        }

        if (DivisionValue == '') {
            message = message + "" + "\u2022 " + $scope.Label.Msg3 + "" + '<br />'
            flag = false;
        }

        if (flag == false) {
              showLssNotification('', message, 'warning');
        }
        else {
            $http({
                method: 'GET',
                cache: false,
                url: getlobdata,
                params: { envId: EnvId }
            }).success(function (data) {
                angular.forEach(data, function (item) {
                    if (item.DivId == DivisionValue && item.LOBusCd == LOBValue) {
                        if (!IsAlreadyexists) {
                            IsAlreadyexists = true;
                        }
                    }
                })

                if (IsAlreadyexists) {
                   showLssNotification('', $scope.Label.Msg4, 'warning');
                }
                else {
                    $http({
                        method: 'GET',
                        cache: false,
                        url: adddivlobs,
                        params: {
                            iEnvID: EnvId,
                            intDivId: DivisionValue,
                            LOBCd: LOBValue,
                            sEmployeeID: EmployeeID
                        }
                    }).success(function (data) {
                        var grid = $("#divLOBGrid").data("kendoGrid")
                        grid.dataSource.read();
                    }).error(function (data) {
                        console.log(data);
                    });
                }
            }).error(function (data) {
                console.log(data);
            });
        }
    }

    function deleteitem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: 'Are you sure want to delete Line of Business "' + dataItem.LOBDesc + '" for Division "' + dataItem.CompanyName + '"?',
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var DivLOBId = dataItem.DivLOBId;
                        $.ajax({
                            url: deletedivlOb,
                            data: {
                                iEnvID: EnvId,
                                recordKey: DivLOBId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#divLOBGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });
    }

    var checkedrows = {};
    function selectRow() {
        var checked = this.checked, row = $(this).closest("tr"), dataItem = $("#divLOBGrid").data("kendoGrid").dataItem(row);
        checkedrows[dataItem.DivLOBId] = [checked, dataItem];
        $('#btndeleteall').attr('disabled', 'disabled');
        $('#btndeleteall').css('color', 'gainsboro');

        angular.forEach(checkedrows, function (item) {
            if (item[0]) {
                $('#btndeleteall').removeAttr('disabled');
                $('#btndeleteall').css('color', '#333');
            }
        })
    }

    $scope.DeleteAll = function () {
        var LOBIds = "";
        var Messages = "";
        angular.forEach(checkedrows, function (item) {
            console.log(item[1]);
            if (item[0]) {
                LOBIds += item[1].DivLOBId + '#';
                Messages = Messages + '\u2022 ' + item[1].CompanyName + ' - ' + item[1].LOBDesc + '<br />'
            }
        })

        if (LOBIds != "") {
            bootbox.dialog({
                message: $scope.Label.Msg6 + '<br /><br />' + Messages,
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $.ajax({
                                url: multipledeletedivlob,
                                data: {
                                    iEnvID: EnvId,
                                    data: LOBIds
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    checkedrows = {}
                                    $('#btndeleteall').attr('disabled', 'disabled');
                                    $('#btndeleteall').css('color', 'gainsboro');
                                    var grid = $("#divLOBGrid").data("kendoGrid")
                                    grid.dataSource.read();
                                },
                                error: function (result) {
                                    console.log(result);
                                    result;
                                }
                            });
                        }
                    },
                    No: {
                        label: "No",
                        callback: function () { }
                    }
                }
            });
        }
    }
}]);
