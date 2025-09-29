lssMvcApp.controllerProvider.register("SupportDataMaintenanceCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Support Data Maintenance");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;

    var dataYN = [{ text: 'Y', value: 'Y' },
              { text: 'N', value: 'N' }];
    $scope.supportDataMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Support Data  Maintenance Export', 'supportDataMaintGrid'));

    $scope.supportDataMaint = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $.ajax({
                    url: getAllSupportDataAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data:JSON.stringify({
                        OrderByCol: "table_name"
                    }),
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

                TrnaslationInd = $("#availtransind").data("kendoDropDownList").value();

                var msg = "";

                bootbox.dialog({
                    message: "Have required code changes been implemented to support this new table?",
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: $scope.Labels.Yes,
                            callback: function () {

                                if (validation(options)) {
                                    $.ajax({
                                        url: insertUpdateDeleteSupportTablesAPI,
                                        data: {
                                            Id: options.data.SupportDataId,
                                            Name: options.data.TableName,
                                            Description: options.data.TableNameDesc,
                                            Type: options.data.Type,
                                            TranslationInd: TrnaslationInd,
                                            Flag: "I"
                                        },
                                        async: false,
                                        cache: false,
                                        success: function (result) {

                                            if (result !== "") {
                                                showLssMessage($scope.Labels.LegalSolutionsSuite, result);

                                            }

                                            var grid = $("#supportDataMaintGrid").data("kendoGrid");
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
                            }
                        },
                        No: {
                            label: $scope.Labels.No,
                            callback: function () {
                                preventAction = true;
                            }
                        }
                    }
                });

            },
            update: function (options) {
                preventAction = false;
                if (validation(options)) {
                    $.ajax({
                        url: insertUpdateDeleteSupportTablesAPI,
                        data: {
                            Id: options.data.SupportDataId,
                            Name: options.data.TableName,
                            Description: options.data.TableNameDesc,
                            Type: options.data.Type,
                            TranslationInd: options.data.AvailForTranslation,
                            Flag: "U"
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result !== "") {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, result);

                            }
                            var grid = $("#supportDataMaintGrid").data("kendoGrid");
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
                id: "SupportDataId",
                fields: {
                    SupportDataId: { type: "number" },
                    TableName: { type: "string" },
                    TableNameDesc: { type: "string" },
                    Type: { type: "string" },
                    IdWithTableName: { type: "string" },
                    AvailForTranslation: { type: "string", defaultValue: { text: 'Y', value: 'Y' } }
                }
            }
        },
        pageSize: $scope.supportDataMaintGridOptions.pageable.pageSize
        , requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.supportDataMaintGridOptions.dataSource = $scope.supportDataMaint;

    $scope.supportDataMaintGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.supportDataMaintGridOptions.autobind = true;
    $scope.supportDataMaintGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.supportDataMaintGridOptions.edit = function (e) { preventAction = true; }
    $scope.supportDataMaintGridOptions.cancel = function (e) { preventAction = false; }
    $scope.supportDataMaintGridOptions.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS Support Data  Maintenance Export', 'supportDataMaintGrid'); }


    $scope.supportDataMaintGridOptions.columns = [
                { field: "TableName", title: $scope.Labels.ColumnTableName, },
                { field: "TableNameDesc", title: $scope.Labels.ColumnDescription, width: "300px" },
                { field: "Type", title: $scope.Labels.ColumnType, editor: editType, attributes: { "class": "textalignright" } },
                { field: "AvailForTranslation", title: $scope.Labels.ColumnTransaction, editor: AvailTranslationIndDropDownEditor },
                //{ command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: 'X', click: deleteItem }], title: "", width: "100px" }
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];


    // Bind Type Column
    function editType(container, options) {
        $('<input  class="k-textbox"  type="Text" maxlength="4"  ng-key-pressed="Numeric" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function validation(options) {
        var sTypeVal = parseInt(options.data.Type.trim())

        if (options.data.TableName.trim() === "") {
            bootbox.alert({
                message: "Please Enter Table Name",
                title: "Alert"
            });
            preventAction = true;
            return false;
        }
        else if (options.data.TableNameDesc.trim() === "") {
            bootbox.alert({
                message: "Please Enter Table Name Description",
                title: "Alert"
            });
            preventAction = true;
            return false;
        }
        else if (options.data.Type.trim() === "" || isNaN(sTypeVal)) {
            bootbox.alert({
                message: "Please Enter Type value",
                title: "Alert"
            });
            preventAction = true;
            return false;
        }
        return true;
    }

    function deleteItem(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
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
                            url: insertUpdateDeleteSupportTablesAPI,
                            data: {
                                Id: dataItem.SupportDataId,
                                Name: dataItem.TableName,
                                Description: dataItem.TableNameDesc,
                                Type: dataItem.Type,
                                TranslationInd: dataItem.AvailForTranslation,
                                Flag: "D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#supportDataMaintGrid").data("kendoGrid");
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


    function AvailTranslationIndDropDownEditor(container, options) {
        var ddlSendEmailInd;
        if (options.model.AvailForTranslation === "")
            ddlSendEmailInd = "Y";
        else
            ddlSendEmailInd = options.model.AvailForTranslation;

        if (options.model.AvailForTranslation === "") {
            var item = $scope.supportDataMaint.getByUid(options.model.uid);
            item.dirty = true;
        }

        $('<input id="availtransind" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    dataSource: {
                        data: dataYN
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#availtransind').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === ddlSendEmailInd;
                            });
                        });
                    }
                });
    }
}]);
