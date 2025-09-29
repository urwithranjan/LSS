lssMvcApp.controllerProvider.register("NoFaultOffStateMaintCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("NoFaultOffStateMaint");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.NoFaultOffStateMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS No Fault Office State Grid Export', 'NoFaultOffStateMaintGrid'));
    var preventAction = false;
    $scope.NoFaultOffStateMaint = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: GetNoFaultOfficeAndStatesAPI,
                    dataType: "json",
                    data: {
                        criteria: "A"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                if (validations(options)) {
                    OfficeId = $("#officedropdown").data("kendoDropDownList").value();
                    StateId = $("#statedropdown").data("kendoDropDownList").value();
                    $.ajax({
                        url: NoFaultOfficesStatesInsertUpdateDeleteAPI,
                        data: {
                            nfOfficeStateId:-1 ,
                            relatedOfficeId: OfficeId,
                            stateId: StateId,
                            EmployeeId: EmployeeId,
                            Flag: "I"
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result === 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MsgAlreadyExists);

                            }

                            var grid = $("#NoFaultOffStateMaintGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                bootbox.alert({
                                    message: $scope.Labels.ErrorMsgDataExists,
                                    title: "Error"
                                });
                            }
                        }
                    });
                }
            },
            update: function (options) {
                preventAction = false;
                if (validations(options)) {
                    OfficeId = $("#officedropdown").data("kendoDropDownList").value();
                    StateId = $("#statedropdown").data("kendoDropDownList").value();
                    $.ajax({
                        url: NoFaultOfficesStatesInsertUpdateDeleteAPI,
                        data: {
                            nfOfficeStateId: options.data.OfficeStateId,
                            relatedOfficeId: OfficeId,
                            stateId: StateId,
                            EmployeeId: EmployeeId,
                            Flag: "U"
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result === 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MsgAlreadyExists);

                            }
                            var grid = $("#NoFaultOffStateMaintGrid").data("kendoGrid");
                            grid.dataSource.read();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        },
                        error: function (result) {
                            if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                bootbox.alert({
                                    message: $scope.Labels.ErrorMsgDataExists,
                                    title: "Error"
                                });
                            }
                        }
                    });
                }
            },

        },

        schema: {
            model: {
                id: "OfficeStateId",
                fields: {
                    OfficeStateId: { type: "number" },
                    RelatedOfficeId: { type: "string" },
                    RelatedOfficeName: { type: "string" },
                    StateId: { type: "string" },
                    StateName: { type: "string" },
                }
            }
        },
        pageSize: $scope.NoFaultOffStateMaintGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.NoFaultOffStateMaintGridOptions.dataSource = $scope.NoFaultOffStateMaint;

    $scope.NoFaultOffStateMaintGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.NoFaultOffStateMaintGridOptions.autobind = true;
    $scope.NoFaultOffStateMaintGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.NoFaultOffStateMaintGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.NoFaultOffStateMaintGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.NoFaultOffStateMaintGridOptions.edit = function (e) {
        preventAction = true;
        e.container.find("input[name='RelatedOfficeId']").each(function () { $(this).attr("disabled", "disabled") });
        e.container.find("input[name='RelatedOfficeId']").each(function () { $(this).attr("style", "background: #dddddd") });
        e.container.find("input[name='StateId']").each(function () { $(this).attr("disabled", "disabled") });
        e.container.find("input[name='StateId']").each(function () { $(this).attr("style", "background: #dddddd") });
    }


    $scope.NoFaultOffStateMaintGridOptions.columns = [
                { field: "OfficeStateId", title: $scope.Labels.ColumnOfficeStateId, hidden: true ,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}},
                { field: "RelatedOfficeId", title: $scope.Labels.ColumnOfficeId, width: "300px",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}},
                { field: "RelatedOfficeName", title: $scope.Labels.ColumnOfficeName, editor: OfficeDropDownEditor },
                { field: "StateId", title: $scope.Labels.ColumnStateId, editable: false,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                { field: "StateName", title: $scope.Labels.ColumnStateName, editor: StateDropDownEditor },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem, }], title: "", width: "100px" }
    ];

    function validations(options) {
        var strMessage = '';
        var returnValue = true;
        if (options.data.RelatedOfficeName.trim() === "" || options.data.RelatedOfficeName.trim() === "0" || options.data.StateName.trim() === "0" || options.data.StateName.trim() === "") {
            strMessage = strMessage + " " + $scope.Labels.BlankFieldMessage + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: $scope.Labels.LegalSolutionsSuite})

        return returnValue;
    }

    function deleteItem(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        if (e)
            e.preventDefault();
        var msg = "";
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg + dataItem.RelatedOfficeName,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: NoFaultOfficesStatesInsertUpdateDeleteAPI,
                            data: {
                                nfOfficeStateId: dataItem.OfficeStateId,
                                relatedOfficeId: dataItem.RelatedOfficeId,
                                stateId: dataItem.StateId,
                                EmployeeId: EmployeeId,
                                Flag: "D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#NoFaultOffStateMaintGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("REFERENCE constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.ErrorMsgRefKeyCons,
                                        title: "Error"
                                    });
                                }
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });

    }


    function OfficeDropDownEditor(container, options) {
        var valOfficeID = parseInt(options.model.RelatedOfficeId);
        $('<input id="officedropdown" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "RelatedOfficeName",
                                dataValueField: "RelatedOfficeId",
                                dataSource: new kendo.data.DataSource({
                                    transport: {
                                        read: function (options) {
                                            $.ajax({
                                                url: GetNoFaultOfficeAndStatesAPI,
                                                async: false,
                                                cache: false,
                                                dataType: "json",
                                                data: {
                                                    criteria: "R",
                                                },
                                                success: function (result) {
                                                    options.success(result);
                                                },
                                                error: function (result) {
                                                    console.log(result);
                                                }
                                            });
                                        },
                                        schema: {
                                            model: {
                                                id: "RelatedOfficeId",
                                                value: "RelatedOfficeName"
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            RelatedOfficeName: "Select", RelatedOfficeId: 0
                                        });

                                    }
                                }),
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#officedropdown').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.RelatedOfficeId === valOfficeID;
                                        });
                                        if ($('#officedropdown').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#officedropdown').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
    }

    function StateDropDownEditor(container, options) {
        var valStateID = parseInt(options.model.StateId);
        $('<input id="statedropdown" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "StateName",
                                dataValueField: "StateId",
                                dataSource: new kendo.data.DataSource({
                                    transport: {
                                        read: function (options) {
                                            $.ajax({
                                                url: GetNoFaultOfficeAndStatesAPI,
                                                async: false,
                                                cache: false,
                                                dataType: "json",
                                                data: {
                                                    criteria: "S",
                                                },
                                                success: function (result) {
                                                    options.success(result);
                                                },
                                                error: function (result) {
                                                    console.log(result);
                                                }
                                            });
                                        },
                                        schema: {
                                            model: {
                                                id: "StateId",
                                                value: "StateName"
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            StateName: "Select", StateId: 0
                                        });

                                    }
                                }),
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#statedropdown').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.StateId === valStateID;
                                        });
                                        if ($('#statedropdown').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#statedropdown').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
    }
}]);
