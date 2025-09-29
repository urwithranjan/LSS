lssMvcApp.controllerProvider.register("MenuMaintenanceCtrl", ['$scope', '$compile', '$parse', 'commonLssService', function ($scope, $compile, $parse, commonLssService) {
    updateTokens();

    profileData = localStorageService.get("userProfileData");
    $scope.Labels = commonLssService.getCurrentLabels();
    var data;
    var length;
    $scope.menuGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Menu Maintenance Grid Export', 'menuGrid'));
    var preventAction = false;

    $scope.LoadCMMenuGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getMenuData,
                    async: false,
                    cache: false,
                    dataType: "json",
                    data: {
                        envId: profileData.EnvId
                    },
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                var locId;
                if (options.data.Culture === "") {
                    locId = 3;
                }
                else { locId = 1; }
                var desc = options.data.Description == "" ? null : options.data.Description;
                if (!IsDuplicate(options.data)) {
                    $.ajax({
                        url: updateMenuData,
                        async: false,
                        cache: false,
                        dataType: "json",
                        data: {
                            envId: profileData.EnvId,
                            id: options.data.Id,
                            type: options.data.Type,
                            label: options.data.Label,
                            position: options.data.Position,
                            description: desc,
                            localId: locId
                        },
                        complete: function (e) {
                            $scope.LoadCMMenuGrid.read();
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            //bootbox.alert({ message: "Successfully updated", title: "Confirmation" });
                        },
                        error: function (result) {
                            console.log(result);
                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                if (!IsDuplicate(options.data)) {
                    var desc = options.data.Description == "" ? null : options.data.Description;
                    $.ajax({
                        url: insertMenuData,
                        async: false,
                        cache: false,
                        dataType: "json",
                        data: {
                            envId: profileData.EnvId,
                            type: options.data.Type,
                            label: options.data.Label,
                            position: options.data.Position,
                            description: desc,
                            localId: options.data.Culture
                        },
                        complete: function (e) {
                            $scope.LoadCMMenuGrid.read();
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            //bootbox.alert({ message: "Successfully inserted", title: "Confirmation" });
                        },
                        error: function (result) {
                            console.log(result);
                        }
                    });
                }
            }
        },
        pageSize: $scope.menuGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "Id",
                fields: {
                    Type: { type: "string", validation: { required: { message: $scope.Labels.ADDMM_MenuTypeReq }, min: 1 } },
                    Label: { type: "string", validation: { required: { message: $scope.Labels.ADDMM_MenuLabelReq }, min: 1 } },
                    Position: { type: "string", validation: { required: { message: $scope.Labels.ADDMM_PositionNoReq }, min: 1 } },
                    Description: { type: "string" },
                    Culture: { type: "string", defaultValue: "1" }
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.onGridEditing = function (arg) {
        preventAction = true;
        arg.container.find("input[name='Type']").attr('maxlength', '1');
        arg.container.find("input[name='Position']").attr('maxlength', '5');
        arg.container.find("input[name='Label']").attr('maxlength', '15');
    }

    $scope.menuGridOptions.dataSource = $scope.LoadCMMenuGrid;
    $scope.menuGridOptions.edit = $scope.onGridEditing;
    $scope.menuGridOptions.autoBind = true;
    $scope.menuGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.menuGridOptions.dataBound = datalength;
    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid('LSS Menu Maintenance Grid Export', 'menuGrid');
    }

    $scope.menuGridOptions.columns = [
            { field: "Type", title: $scope.Labels.ADDMM_MenuType },
            { field: "Culture", title: $scope.Labels.ADDMM_CultureName, editor: CultureInfo },
            { field: "Label", title: $scope.Labels.ADDMM_MenuLabel },
            { field: "Position", title: $scope.Labels.ADDMM_PositionNo },
            { field: "Description", title: $scope.Labels.ADDMM_Description },         
           { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " ", imageClass: "k-icon k-delete" }], title: "", width: "100px" }];
                
    $scope.menuGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.menuGridOptions.cancel = function (e) {
        preventAction = false;
    }
    function CultureInfo(container, options) {
        $('<input id="CultureId" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "text",
                                dataValueField: "value",
                                serverFiltering: true,
                                dataSource: [{ text: 'en-US', value: '1' }],
                                dataBound: function (e) {
                                    if (options.model.Culture !== "") {
                                        $("#CultureId").data("kendoDropDownList").value(1);
                                    }
                                    else {
                                        $("#CultureId").data("kendoDropDownList").value("");
                                    }
                                }
                            })
    }

    $scope.menuGridOptions.remove = function (e) {
        if (e !== undefined)
            e.preventDefault();

        bootbox.dialog({      
            message: $scope.Labels.ADDMM_DeleteConfirm,
            title: $scope.Labels.ADDMM_Confirmation,
            buttons: {
                Yes: {
                    label: $scope.Labels.ADDMM_Yes,
                    callback: function () {
                        $.ajax({
                            url: deleteMenuData,
                            cache: false,
                            dataType: "json",
                            data: {
                                envId: profileData.EnvId,
                                id: e.model.Id
                            },
                            success: function (result) {
                                $scope.LoadCMMenuGrid.read();
                            }
                        });
                    }
                },
                NO: {
                    label: $scope.Labels.ADDMM_No
                }
            }
        });
        $scope.LoadCMMenuGrid.read();
    }
    function IsDuplicate(currentRow) {
        for (var i = 0; i < length; i++) {
            if (data[i].Type.toUpperCase() == currentRow.Type.toUpperCase() && data[i].Label.toUpperCase() == currentRow.Label.toUpperCase() && data[i].Position.toUpperCase() == currentRow.Position.toUpperCase() && data[i].dirty == false) {
                bootbox.alert({
                    message: $scope.Labels.ADDMM_RecordExists,
                    title: $scope.Labels.ADDMM_Alert
                })
                return true;
                break;
            }
        }
        return false;
    }
}]);