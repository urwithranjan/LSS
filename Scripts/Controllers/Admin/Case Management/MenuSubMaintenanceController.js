lssMvcApp.controllerProvider.register("MenuSubMaintenanceCtrl", ['$scope', '$compile', '$parse', 'commonLssService', function ($scope, $compile, $parse, commonLssService) {
    updateTokens();
    profileData = localStorageService.get("userProfileData");

    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;
    $scope.menuSubGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Menu Sub maintenance', 'menuSubGrid'));

    $.ajax({
        url: getMenuSupportData,
        data: {
            envId: profileData.EnvId
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.PageDetails = result.PageInfo;
            $scope.MenuDetails = result.MenuInfo;
        }
    });

    $scope.LoadCMMenuSubGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getMenuSubData,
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
                $.ajax({
                    url: updateMenuSubData,
                    async: false,
                    cache: false,
                    dataType: "json",
                    data: {
                        envId: profileData.EnvId,
                        menuSubId: options.data.MenuSubId,
                        menuId: options.data.MenuId,
                        pageId: options.data.PageId,
                        menuSubLabel: options.data.MenuSubLabel,
                        positionNo: options.data.PositionNo,
                        description: options.data.Description,
                        menuSubTitle: options.data.MenuSubTitle
                    },
                    complete: function (e) {
                        $scope.LoadCMMenuSubGrid.read();
                    },
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        //bootbox.alert({ message: $scope.Labels.UpdateMsg, title: $scope.Labels.ConfirmationMsg });
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                var mId = $("#menuId").data("kendoDropDownList").value();
                var pId = $("#pageid").data("kendoDropDownList").value();
                var posNo;
                if (options.data.PositionNo === "") {
                    posNo = 0;
                }
                else {
                    posNo = parseInt(options.data.PositionNo)
                }

                $.ajax({
                    url: insertMenuSubData,
                    async: false,
                    cache: false,
                    dataType: "json",
                    data: {
                        envId: profileData.EnvId,
                        menuId: parseInt(mId),
                        pageId: parseInt(pId),
                        subLabel: options.data.MenuSubLabel,
                        positionNo: posNo,
                        description: options.data.Description,
                        subTitle: options.data.MenuSubTitle
                    },
                    complete: function (e) {
                        $scope.LoadCMMenuSubGrid.read();
                    },
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        //bootbox.alert({ message: $scope.Labels.Completed, title: "" });
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            }
        },
        pageSize: $scope.menuSubGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "MenuSubId",
                fields: {
                    MenuId: {
                        type: "number",
                        validation: {
                            required: true
                        }
                    },
                    PageId: {
                        type: "string",
                        validation: {
                            required: true
                        }
                    },
                    MenuSubLabel: { type: "string", validation: { required: { message: $scope.Labels.MenuSubReq }, min: 1 } },
                    CultureName: { editable: false, type: "string" },
                    PositionNo: { type: "number", validation: { min: 0, required: true } },
                    Description: { type: "string" },
                    MenuSubTitle: { type: "string" }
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
        arg.container.find("input[name='PositionNo']").attr('maxlength', '5');
    }

    $scope.menuSubGridOptions.dataSource = $scope.LoadCMMenuSubGrid;
    $scope.menuSubGridOptions.edit = $scope.onGridEditing;
    $scope.menuSubGridOptions.autoBind = true;
    $scope.menuSubGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.menuSubGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.menuSubGridOptions.columns = [
            { field: "MenuId", title: $scope.Labels.MenuId, editor: MenuInfo, attributes: { "class": "textalignright" } },
            { field: "PageId", title: $scope.Labels.PageId, editor: PageInfo, attributes: { "class": "textalignright" } },
            { field: "MenuSubLabel", title: $scope.Labels.MenuSubLabel },
            { field: "CultureName", title: $scope.Labels.CultureName },
            { field: "PositionNo", title: $scope.Labels.PositionNo, attributes: { "class": "textalignright" } },
            { field: "Description", title: $scope.Labels.Description },
            { field: "MenuSubTitle", title: $scope.Labels.MenuSubTitle },
            { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " ",imageClass:"k-icon k-delete" }], title: "", width: "100px" }];

    $scope.menuSubGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    function MenuInfo(container, options) {
        var menu = parseInt(options.model.MenuId);
        $('<input id="menuId" required name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "Description",
                    dataValueField: "Id",
                    serverFiltering: true,
                    dataSource: $scope.MenuDetails,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#menuId').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.Id === menu;
                            });
                        });
                    }
                });
    }

    function PageInfo(container, options) {
        var pageId = parseInt(options.model.PageId);
        $('<input id="pageid" required name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "Description",
                    dataValueField: "Id",
                    serverFiltering: true,
                    dataSource: $scope.PageDetails,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#pageid').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.Id === pageId;
                            });
                        });
                    }
                });
    }

    $scope.menuSubGridOptions.remove = function (e) {
        if (e !== undefined)
            e.preventDefault();
        bootbox.dialog({
            message: $scope.Labels.DeleteMsg,
            title: $scope.Labels.ConfirmationMsg,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteMenuSubData,
                            cache: false,
                            dataType: "json",
                            data: {
                                envId: profileData.EnvId,
                                menuSubId: e.model.MenuSubId
                            },
                            success: function (result) {
                                $scope.LoadCMMenuSubGrid.read();
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
        $scope.LoadCMMenuSubGrid.read();
    }

}]);