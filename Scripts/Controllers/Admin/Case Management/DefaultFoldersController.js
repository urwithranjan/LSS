lssMvcApp.controllerProvider.register("DefaultFoldersCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = commonLssService.getCurrentLabels();
    var preventAction = false;

    $scope.DefaultFoldersGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Default Folders Grid Export', 'DefaultFoldersGrid'));// load Report
    $scope.DefaultFoldersGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid 
    $scope.LoadDefaultFoldersGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {
                var divisionId = $('#DivisionDropDown').data("kendoDropDownList").value();
                if (typeof divisionId === 'undefined') {
                    divisionId = 0;
                }
                else {
                    divisionId = parseInt(divisionId);
                }
                var lobCd = $('#LobDropDown').data("kendoDropDownList").value();
                if (typeof lobCd === 'undefined') {
                    lobCd = "0";
                }

                $.ajax({
                    url: updateAPIURLWithData(getDefaultFoldersAPI, {
                        divId: divisionId,
                        lobCd: lobCd,
                    }),
                    dataType: "json",
                    type: 'GET',
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);

                    },
                    error: function (result) {
                    }
                });
            },
            create: function () { },
            update: function () { }
        },
        pageSize: $scope.DefaultFoldersGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "DocManDefaultFolderId",
                fields: {
                    DocManDefaultFolderId: { type: "number" },
                    DocManName: {
                        type: "string",
                        validation: { required: true, maxlength: 70, required: { message: $scope.Labels.FolderName + " is required" } }
                    },
                    ParentId: { type: "number" },
                    LevelId: { type: "number" },
                    SystemGenerated: { type: "boolean" },
                    ReadOnly: { type: "boolean" },
                    Active: { type: "boolean" },
                    DivisionName: { type: "string" },
                    LobDesc: { type: "string" },
                    DivisionId: { type: "number" },
                    LobCd: { type: "string" },
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    // Set Grid Column properties
    $scope.DefaultFoldersGridOptions.columns = [
        { field: "DocManName", title: $scope.Labels.FolderName },
        { field: "DivisionName", title: $scope.Labels.Division, editor: divisionEditor },
        { field: "LobDesc", title: $scope.Labels.LineOfBusiness, editor: lobDescEditor },
        {
            field: "ReadOnly", title: $scope.Labels.ReadOnly, editor:
                //"<label><input name='ReadOnlyRadio' type='radio' checked value='true'> True " +
            //"<label><input name='ReadOnlyRadio' type='radio'  value='false'> False"
                    //LSS-8761 start
            "<label><input name='ReadOnlyRadio' type='radio' data-bind='checked:ReadOnly' value='true'>&nbsp;True&nbsp;</label>"
           + "<label><input name='ReadOnlyRadio' type='radio' data-bind='checked:ReadOnly' value='false'>&nbsp;False&nbsp;</label>"
            //LSS-8761 end
        },
        {
                field: "Active", title: $scope.Labels.Active, editor:
            //    "<label><input name='ActiveRadio' type='radio' checked value='true' checked = 'checked' > True " +
                //    "<label><input name='ActiveRadio' type='radio'  value='false'> False"
                //LSS-8761 start
             "<label><input name='ActiveRadio' type='radio' data-bind='checked:Active' value='true'>&nbsp;True&nbsp;</label>"
           + "<label><input name='ActiveRadio' type='radio' data-bind='checked:Active' value='false'>&nbsp;False&nbsp;</label>"
            //LSS-8761 end
            },
        
        {
            command: [{
                name: "edit",
                text: { edit: " ", cancel: " ", update: " " },
                click: editRelation
            },
            {
                name: "Delete", text: "", imageClass: "k-icon k-delete",
                click: deleteRelation  //add a click event listener on the delete button
            }
            ]
        }
    ];
    $scope.DefaultFoldersGridOptions.dataSource = $scope.LoadDefaultFoldersGridDataSource;
    $scope.DefaultFoldersGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.DefaultFoldersGridOptions.autoBind = true;
    $scope.DefaultFoldersGridOptions.editable = { mode: 'inline', confirmation: false };

    $scope.DefaultFoldersGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.DefaultFoldersGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.DefaultFoldersGridOptions.edit = function (e) {
        preventAction = true;
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Adding New
            e.preventDefault();
            var dataItem = $scope.DefaultFoldersGrid.dataItem($(e.currentTarget).closest("tr"));
            var folderName = dataItem.DocManName;
            if (folderName !== "" && typeof folderName !== 'undefined') {
                //bootbox.dialog({
                //    message: $scope.Labels.DataNotFilled,
                //    title: $scope.LabelsCommon.Error,
                //    buttons: {
                //        Ok: {
                //            label: $scope.LabelsCommon.Ok,
                //        },
                //    }
                //});
            //}
            //else {
                var divisionName = $("#DivisionCombo").data("kendoDropDownList").text();
                var lobName = $("#LobDescCombo").data("kendoDropDownList").text();
                bootbox.dialog({
                    message: kendo.format($scope.Labels.AddAllMatters, divisionName, lobName),
                    title: $scope.Labels.LabelAlert,
                    buttons: {
                        Yes: {
                            label: $scope.LabelsCommon.Yes,
                            callback: function () {
                                $scope.AddNewDefaultFolder(dataItem, 1);
                            }
                        },
                        No: {
                            label: $scope.LabelsCommon.No,
                            callback: function () {
                                $scope.AddNewDefaultFolder(dataItem, 0);
                            }
                        },
                    }
                });
            }
        });
    }
    $scope.AddNewDefaultFolder = function (dataItem, updateMatters) {
        preventAction = false;
        var folderName = dataItem.DocManName;
        var readOnly = dataItem.ReadOnly;
        if (readOnly) {
            readOnly = 1;
        } else {
            readOnly = 0;
        }
        var active = dataItem.Active;
        if (active) {
            active = 1;
        } else {
            active = 0;
        }
        var parentId = dataItem.ParentId;
        var levelId = dataItem.LevelId;

        var divId = parseInt($("#DivisionCombo").val());
        var lobCd = $("#LobDescCombo").val();
        $.ajax({
            url: updateAPIURLWithData(insertDefaultFolderAPI, {
                folderName: folderName,
                readOnly: readOnly,
                active: active,
                parentId: parentId,
                levelId: levelId,
                updateMatters: updateMatters,
                divId: divId,
                lobCd: lobCd
            }),
            type: 'POST',
            success: function (data, textStatus, xhr) {
                $scope.previousLobCd = "0";
                $scope.previousDivisionId = 0;
                $scope.RefreshGrid('DefaultFoldersGrid');
            },
            error: function (data, textStatus, xhr) {
            }
        });
    }

    function editRelation(e) {
        preventAction = true;
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Editing existing item
            e.preventDefault();
            preventAction = false;
            var dataItem = $scope.DefaultFoldersGrid.dataItem($(e.currentTarget).closest("tr"));
            var folderId = dataItem.DocManDefaultFolderId;
            var folderName = dataItem.DocManName;
            var readOnly = dataItem.ReadOnly;
            if (readOnly) {
                readOnly = 1;
            } else {
                readOnly = 0;
            }
            var active = dataItem.Active;
            if (active) {
                active = 1;
            } else {
                active = 0;
            }
            var parentId = dataItem.ParentId;
            var levelId = dataItem.LevelId;
            var divId = parseInt($("#DivisionCombo").val());
            var lobCd = $("#LobDescCombo").val();

            if (folderName === "" || typeof folderName ==='undefined') {
                bootbox.dialog({
                    message: $scope.Labels.DataNotFilled,
                    title: $scope.LabelsCommon.Error,
                    buttons: {
                        Ok: {
                            label: $scope.LabelsCommon.Ok,
                        },
                    }
                });
            }
            else {
                $.ajax({
                    url: updateAPIURLWithData(updateDefaultFolderAPI, {
                        folderId: folderId,
                        folderName: folderName,
                        readOnly: readOnly,
                        active: active,
                        parentId: parentId,
                        levelId: levelId,
                        divId: divId,
                        lobCd: lobCd
                    }),
                    type: 'PUT',
                    success: function (data, textStatus, xhr) {
                        $scope.previousLobCd = "0";
                        $scope.previousDivisionId = 0;
                        $scope.RefreshGrid('DefaultFoldersGrid');
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }

    // Delete a row
    function deleteRelation(e) {
        if (e) {
            e.preventDefault();
        }
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: kendo.format($scope.Labels.DeleteFolderAlert, dataItem.DocManName),
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.LabelsCommon.Yes,
                    callback: function () {
                        var folderId = dataItem.DocManDefaultFolderId;
                        $.ajax({
                            url: updateAPIURLWithData(deleteDefaultFolderAPI, {
                                folderId: folderId
                            }),
                            type: 'DELETE',
                            success: function (data, textStatus, xhr) {
                                $scope.RefreshGrid('DefaultFoldersGrid');
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                },
                No: {
                    label: $scope.LabelsCommon.No,
                    callback: function () {
                    }
                }
            }
        });
    }

    $.ajax({
        url: getDivisionListAPI,
        dataType: "json",
        data: {
            iEnvID: Env,
            EmpId: EmployeeId,
        },
        async: false,
        cache: false,
        success: function (result) {
            $scope.DivisionDataSourceNew = jQuery.extend([], result);
            $scope.DivisionDataSourceNew.unshift({ "DivisionID": 0, "DivisionName": $scope.Labels.AllDivisions });
            result.unshift({ "DivisionID": "0", "DivisionName": $scope.LabelsCommon.All });
            $scope.DivisionDataSource = result;
        },
        error: function (result) {
        }
    });

    $("#DivisionDropDown").kendoDropDownList({
        autoWidth: true,
        dataSource: $scope.DivisionDataSource,
        dataTextField: "DivisionName",
        dataValueField: "DivisionID",
    });

    $.ajax({
        url: getLobCdsAPI,
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            result.unshift({ "LobCd": "0", "LobDesc": $scope.LabelsCommon.All });
            $scope.LobDataSourceForNew = jQuery.extend([], result);
            $scope.LobDataSource = result;
        },
        error: function (result) {
        }
    });

    $("#LobDropDown").kendoDropDownList({
        autoWidth: true,
        dataSource: $scope.LobDataSource,
        dataTextField: "LobDesc",
        dataValueField: "LobCd",
    });

    $('#submitButton').bind('click', function () {
        $scope.LoadDefaultFoldersGridDataSource.read();
    });

    function divisionEditor(container, options) {
        $scope.previousDivisionId = options.model.DivisionId;
        $('<input id="DivisionCombo" name="' + options.field + '" data-text-field="DivisionName" data-value-field="DivisionID" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.DivisionDataSourceNew
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#DivisionCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.DivisionID === $scope.previousDivisionId;
                        });
                    });
                }
            });
    }

    function lobDescEditor(container, options) {
        $scope.previousLobCd = options.model.LobCd.toString();
        if ($scope.previousLobCd == "") {
            $scope.previousLobCd = "0";
        }
        $('<input id="LobDescCombo" name="' + options.field + '" data-text-field="LobDesc" data-value-field="LobCd" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.LobDataSourceForNew
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#LobDescCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.LobCd === $scope.previousLobCd;
                        });
                    });
                }
            });
    }

    $scope.RefreshGrid = function (gridId) {
        $('#' + gridId).data('kendoGrid').dataSource.read();
    }
}]);
