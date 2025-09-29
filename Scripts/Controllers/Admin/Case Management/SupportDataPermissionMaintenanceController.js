lssMvcApp.controllerProvider.register("SupportDataPermissionMaintenanceCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Support Data Permission Maintenance");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    //$scope.Labels = GetScreenLocalizationLabels("AdminSupportDataPermissionMaint");
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;

    $scope.supportDataPermissionMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Support Data Permission Maintenance Export', 'supportDataPermissionMaintGrid'));

    $scope.supportDataMaint = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: GetAllSupportPermissionDataAPI,
                    dataType: "json",
                    async: true,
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
                TableNameValue = $("#TableName").data("kendoDropDownList").value();
                UserGroupValue = $("#UserGroupName").data("kendoDropDownList").value();
                if (TableNameValue != 0 && UserGroupValue != 0) {
                    $.ajax({
                        url: InsertUpdateDeleteSupportTablePermissionsAPI,
                        data: {
                            Id: options.data.SupportDataPermissionId,
                            TableId: TableNameValue,
                            UserGroupId: UserGroupValue,
                            LastUpdatedBy: EmployeeId,
                            Flag: "I"
                        },
                        async: false,
                        cache: false,
                        success: function (result) {

                            if (result !== "") {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, result);

                            }

                            var grid = $("#supportDataPermissionMaintGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                        }
                    });
                }
                else
                {
                    if(TableNameValue==0)
                    {
                        bootbox.alert({
                            message: 'Please Select table name.',
                            title: "Error"
                        });
                    }
                    else if(UserGroupValue==0)
                    {
                        bootbox.alert({
                            message: 'Please Select user group.',
                            title: "Error"
                        });
                    }
                }
            },
            update: function (options) {
                preventAction = false;
                TableNameValue = $("#TableName").data("kendoDropDownList").value();
                UserGroupValue = $("#UserGroupName").data("kendoDropDownList").value();
                $.ajax({
                    url: InsertUpdateDeleteSupportTablePermissionsAPI,
                    data: {
                        Id: options.data.SupportDataPermissionId,
                        TableId: TableNameValue,
                        UserGroupId: UserGroupValue,
                        LastUpdatedBy: EmployeeId,
                        Flag: "U"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result !== "") {
                            showLssMessage($scope.Labels.LegalSolutionsSuite, result);
                        }
                        var grid = $("#supportDataPermissionMaintGrid").data("kendoGrid");
                        grid.dataSource.read();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    },
                    error: function (result) {

                    }
                });

            },

        },

        schema: {
            model: {
                id: "SupportDataPermissionId",
                fields: {
                    SupportDataPermissionId: { type: "number" },
                    TableName: {
                        validation: { required: true, maxlength: 70, required: { message: $scope.Labels.TableName + " is required" } }
                        
                    },
                    SupportDataId: { type: "string" },
                    UserGroup: { type: "string" },
                    UserGroupId: { type: "string" }
                }
            }
        },

        pageSize: $scope.supportDataPermissionMaintGridOptions.pageable.pageSize
        , requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.supportDataPermissionMaintGridOptions.dataSource = $scope.supportDataMaint;

    $scope.supportDataPermissionMaintGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];

    $scope.supportDataPermissionMaintGridOptions.autobind = true;
    $scope.supportDataPermissionMaintGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.supportDataPermissionMaintGridOptions.edit = function (e) { preventAction = true; }
    $scope.supportDataPermissionMaintGridOptions.cancel = function (e) { preventAction = false; }
    $scope.supportDataPermissionMaintGridOptions.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS Support Data Permission Maintenance Export', 'supportDataPermissionMaintGrid'); }

    $scope.supportDataPermissionMaintGridOptions.columns = [
               // { field: "SupportDataPermissionId", hidden: true },
                { field: "TableName", title: $scope.Labels.TableName, width: "300px", editor: TableNameDropDownEditor, validation: { required: true } },
               // { field: "SupportDataId",  hidden: true },
                { field: "UserGroup", title: $scope.Labels.UserGroup, editor: UserGroupDropDownEditor },
                //{ field: "UserGroupId", title: $scope.Labels.UserGroupId, hidden: true },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];

    function deleteItem(e) {

        if (e)
            e.preventDefault();
        var msg = "";
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));

        bootbox.dialog({
            message: $scope.Labels.DeleteMsg1 + "(" + dataItem.TableName + ") " + $scope.Labels.DeleteMsg2,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: InsertUpdateDeleteSupportTablePermissionsAPI,
                            data: {
                                Id: dataItem.SupportDataPermissionId,
                                TableId: dataItem.SupportDataId,
                                UserGroupId: dataItem.UserGroupId,
                                LastUpdatedBy: EmployeeId,
                                Flag: "D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#supportDataPermissionMaintGrid").data("kendoGrid");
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

    function TableNameDropDownEditor(container, options) {
        var valTableNameID = parseInt(options.model.SupportDataId);
        var OrderBy = JSON.stringify({OrderByCol: "table_name,support_data_id"})
        $('<input id="TableName" name="TableName" required data-required-msg="Please Select a Table Name" data-text-field="TableName" data-value-field="SupportDataId" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "TableName",
                    dataValueField: "SupportDataId",
                    autoBind: true,
                    serverFiltering: true,
                    optionLabel: "Select Table Name",
                    dataSource: new kendo.data.DataSource({
                        transport: {
                            read: function (options){
                                $.ajax({
                                    url: getAllSupportDataAPI,
                                    dataType: "json",
                                    type: 'POST',
                                    contentType: "application/json",
                                    data: OrderBy,
                                    success: function (result) {
                                        options.success(result);
                                    },
                                    error: function (result) {
                                        options.error(result);
                                    }
                                });
                            },
                            schema: {
                                model: {
                                    id: "SupportDataId",
                                    value: "TableName"
                                }
                            }
                        },
                        //requestEnd: function (e) {
                        //    e.response.unshift({
                        //        TableName: "Select", SupportDataId: 0
                        //    });

                        //}
                    }),
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#TableName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.SupportDataId === valTableNameID;
                            });
                            if ($('#TableName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#TableName').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        $('<span class="k-invalid-msg" data-for="TableName"></span>').appendTo(container);
        $("#TableName").data('kendoDropDownList').select(1);
    }
    function UserGroupDropDownEditor(container, options) {
        var valSupporDataID = parseInt(options.model.UserGroupId);

        //$('<input id="UserGroupName" name="' + options.field + '"/>')
        $('<input  id="UserGroupName" data-text-field="UserGroupCD" name="UserGroupName"  required data-required-msg="Please Select an User Group" data-value-field="UserGroupID" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "UserGroupCD",
                    dataValueField: "UserGroupID",
                    autoBind: true,
                    serverFiltering: true,
                    optionLabel: "Select User Group",
                    dataSource: new kendo.data.DataSource({
                        transport: {
                            read: {
                                url: SupportPermissionGetUserGroupCodesAPI,
                                dataType: "json",
                            },
                            schema: {
                                model: {
                                    id: "UserGroupID",
                                    value: "UserGroupCD"
                                }
                            }
                        },
                        //requestEnd: function (e) {
                        //    e.response.unshift({
                        //        UserGroupCD: "Select", UserGroupID: 0
                        //    });

                        //}
                    }),
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#UserGroupName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.UserGroupID === valSupporDataID;
                            });
                            if ($('#UserGroupName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#UserGroupName').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        $('<span class="k-invalid-msg" data-for="UserGroupName"></span>').appendTo(container);
        $("#UserGroupName").data('kendoDropDownList').select(1);
    }
}]);
