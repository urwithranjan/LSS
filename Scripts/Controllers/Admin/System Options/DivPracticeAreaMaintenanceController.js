lssMvcApp.controllerProvider.register("DivPracticeAreaCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Division Practice Area");

    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;

    $scope.Label = commonLssService.getCurrentLabels();
    $scope.Save = $scope.Label.Save;
    $scope.Delete = $scope.Label.Delete;
    var checkedrows = {};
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
                        // console.log(result);
                    }
                });
            }
        }
    };

    $scope.sourceLawPracticeArea = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: gettypeofpracticearea,
                    data: {
                        envId: EnvId,
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        var LOBComb = $("#LawPracticeAreaComboBox").data("kendoComboBox");
                        LOBComb.select(0);
                    },
                    error: function (result) {
                        options.error(result);
                        // console.log(result);
                    }
                });
            }
        }
    };


    $scope.AddDivPracticeArea = function () {

        var ComboBoxDivisionValue = $('#divisionComboBox').data('kendoComboBox').value();
        var ComboBoxPracticeAreaValue = $('#LawPracticeAreaComboBox').data('kendoComboBox').value();
        var ComboBoxDivisionText = $('#divisionComboBox').data('kendoComboBox').text()
        var ComboBoxPracticeAreaText = $('#LawPracticeAreaComboBox').data('kendoComboBox').text()


        DivisionValue = ComboBoxDivisionValue === undefined ? '' : ComboBoxDivisionValue;
        PracticeAreaValue = ComboBoxPracticeAreaValue === undefined ? '' : ComboBoxPracticeAreaValue;
        var flag = true;
        var IsAlreadyexists = false;
        var message = $scope.Label.Msg1 + '<br /><br />';

        if (DivisionValue == '') {
            message = message + "" + "\u2022  " + $scope.Label.Msg2 + "" + '<br />'

            flag = false;
        }
        if (PracticeAreaValue == '') {
            message = message + "" + "\u2022  " + $scope.Label.Msg3 + "" + '<br />'
            flag = false;
        }

        if (flag == false) {
             showLssNotification('', message, 'warning');
           // bootbox.alert({ message: message, title: "Warning" });
        }
        else {
            $http({
                method: 'GET',
                cache: false,
                url: getdivipracticeareadata,
                params: {
                    envId: EnvId
                }
            }).success(function (data) {
                angular.forEach(data, function (item) {

                    if (item.DivName == ComboBoxDivisionText && item.TOLDesc == ComboBoxPracticeAreaText) {
                        if (!IsAlreadyexists) {
                            IsAlreadyexists = true;
                        }
                    }
                })

                if (IsAlreadyexists) {
                       showLssNotification('', $scope.Label.Msg4, 'warning');
                   // bootbox.alert({ message: $scope.Label.Msg4, title: "Warning" });
                }
                else {
                    $http({
                        method: 'GET',
                        cache: false,
                        url: adddivpracticeareas,
                        params: {
                            iEnvID: EnvId,
                            intDivId: DivisionValue,
                            intLawTypeId: PracticeAreaValue,
                            sEmployeeID: EmployeeID
                        }
                    }).success(function (data) {
                        var grid = $("#divPracticeAreaGrid").data("kendoGrid")
                        grid.dataSource.read();
                        //bootbox.alert({ message: $scope.Label.Msg5, title: "Success" });
                    }).error(function (data) {
                        console.log(data);
                    });
                }
            }).error(function (data) {
                console.log(data);
            });
        }
    }

    $scope.divPracticeAreaGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Division Practice Area Grid Export', 'divPracticeAreaGrid'));

    $scope.divPracticeAreaSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getdivipracticeareadata,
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
        pageSize: $scope.divPracticeAreaGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "DivLawtypeId",
            }
        }
    });

    $scope.divPracticeAreaGridOptions.dataSource = $scope.divPracticeAreaSource;
    $scope.divPracticeAreaGridOptions.autobind = true;
    $scope.divPracticeAreaGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.divPracticeAreaGridOptions.columns = [
                { template: '<input type="checkbox" id="#:DivLawtypeId#" class="checkbox"></input>', width: 30 },
                { field: "DivLawtypeId", title: " ", hidden: true, menu: false },
                { field: "DivId", title: " ", hidden: true, menu: false },
                { field: "DivName", title: $scope.Label.GridColDivision},
                { field: "TOLDesc", title: $scope.Label.GridColLawPracticeArea},
                { command: [{ name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteitem }], title: $scope.Label.Delete, width: "100px", menu: false }

    ];

    $scope.divPracticeAreaGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Division Practice Area Grid Export', 'divPracticeAreaGrid');
        $("#divPracticeAreaGrid .k-grid-content").on("click", ".checkbox", selectRow);
    }

    //on click of the checkbox:
    function selectRow() {
        var checked = this.checked, row = $(this).closest("tr"), dataItem = $("#divPracticeAreaGrid").data("kendoGrid").dataItem(row);
        checkedrows[dataItem.DivLawtypeId] = [checked, dataItem];
        $('#btndeleteall').attr('disabled', 'disabled');
        $('#btndeleteall').css('color', 'gainsboro');
        angular.forEach(checkedrows, function (item) {
            if (item[0]) {
                $('#btndeleteall').removeAttr('disabled');
                $('#btndeleteall').css('color', '#333');
                //  console.log(item[1].DivId);
            }
        })
    }


    $scope.DeleteAll = function () {
        var DivLawtypeIds = "";
        var Messages = "";
        angular.forEach(checkedrows, function (item) {
            // console.log(item[1]);
            if (item[0]) {
                DivLawtypeIds += item[1].DivId + '~' + item[1].DivLawtypeId + '#';
                Messages = Messages + '\u2022 ' + item[1].DivName + ' - ' + item[1].TOLDesc + '<br />'
            }
        })
        if (DivLawtypeIds != "") {
            console.log(DivLawtypeIds);

            bootbox.dialog({
                message: $scope.Label.Msg6 + '<br /><br />' + Messages,
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $.ajax({
                                url: multideletepracarea,
                                data: {
                                    iEnvID: EnvId,
                                    data: DivLawtypeIds
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    checkedrows = {}
                                    $('#btndeleteall').attr('disabled', 'disabled');
                                    $('#btndeleteall').css('color', 'gainsboro');
                                    var grid = $("#divPracticeAreaGrid").data("kendoGrid")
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
                        callback: function () {

                        }
                    }
                }
            });
        }
    }

    function deleteitem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: 'Are you sure want to delete Practice Area "' + dataItem.TOLDesc + '" for Division "' + dataItem.DivName + '"?',
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var DivLawtypeId = dataItem.DivLawtypeId;
                        var DivId = dataItem.DivId;
                        $.ajax({
                            url: deleteivpracticeareas,
                            data: {
                                iEnvID: EnvId,
                                intDivId: DivId,
                                intLawTypeId: DivLawtypeId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#divPracticeAreaGrid").data("kendoGrid")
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
}]);
