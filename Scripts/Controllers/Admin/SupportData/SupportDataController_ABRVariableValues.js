lssMvcApp.controllerProvider.register("SupportData_ABRValuesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridABR_VALUES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridABR_VALUES'));

    $scope.gridABRValues_DataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: getABRValuesDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result !== null)
                                options.success(result);
                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "RowId",
                fields: {
                    Id: { hidden: true },
                    DivId: { hidden: true },
                    Code: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Des: { hidden: false },
                    Value: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridABR_VALUES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridABR_VALUES_Options.dataSource = $scope.gridABRValues_DataSource;
    $scope.gridABR_VALUES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridABR_VALUES_Options.autoBind = false;
    $scope.gridABR_VALUES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridABR_VALUES_Options.edit = function (e) {
        preventAction = true;
    }
    $scope.gridABR_VALUES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridABR_VALUES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridABR_VALUES'); }
    $scope.gridABR_VALUES_Options.columns = [
        {
            field: "Code", title: $scope.Labels.Division, editor: DivisionDropDownEditor
        },
        {
            field: "Des", title: $scope.Labels.Variable_Name, editor: VariableDropDownEditor
        },
        {
            field: "Value", title: $scope.Labels.Value, editor: ValueEditor
        },
            {
                command: [{
                    name: "edit", text: { edit: " ", cancel: " ", update: " " }
                }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
            }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var isValid = ValidateData(flag);
        if (isValid) {
            var _data = PrepareData(flag, options.data);
            $scope.AlterSupportTableData(flag, _data);
            var grid = $('#gridABR_VALUES').data("kendoGrid");
            grid.dataSource.read();
        }
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData(alterFlag) {
        var isValid = true;
        var selDivisionCode = "";
        var selVariableCode = "";

        if (alterFlag === "I") {
            if ($("#selDivisionCode").data("kendoDropDownList") !== null)
                selDivisionCode = $("#selDivisionCode").data("kendoDropDownList").value();

            if ($("#selVariableName").data("kendoDropDownList") !== null)
                selVariableCode = $("#selVariableName").data("kendoDropDownList").value();

            if (selDivisionCode === "" || selVariableCode === "") {
                bootbox.dialog({
                    message: $scope.Labels.DivSelectValidation,
                    title: $scope.Labels.alertTitle,
                    buttons: {
                        Ok: {
                            label: "Ok"
                        }
                    }
                });
                isValid = false;
            }
        }

        return isValid;
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";

        if (alterFlag === "I") {
            var divisionCode = "";
            var variableId = "";

            if ($("#selDivisionCode").data("kendoDropDownList") !== null)
                divisionCode = $("#selDivisionCode").data("kendoDropDownList").value();
            if ($("#selVariableName").data("kendoDropDownList") !== null)
                variableId = $("#selVariableName").data("kendoDropDownList").value();

            sData = divisionCode + "##" + variableId + "##" + dataItem.Value;
        }
        else if (alterFlag === "U")
            sData = dataItem.DivId + "##" + dataItem.Id + "##" + dataItem.Value;
        else if (alterFlag === "D") {
            sData = dataItem.DivId + "##" + dataItem.Id + "##" + "0";
        }
        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.AllDivisionNamesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getAllDivisionNamesAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.ABRVariableNamesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getABRVariableNamesAPI,
                    dataType: "json",
                    success: function (result) {
                        if (result !== null) {
                            options.success(result);
                        }
                        else
                            options.error(null);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    function DivisionDropDownEditor(container, options) {
        if (options.model.isNew()) {
            $('<input id="selDivisionCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: false,
                            dataTextField: "CompanyName",
                            dataValueField: "CompanyId",
                            dataSource: $scope.AllDivisionNamesList
                        });
        }
        else {
            $('<input id="selDivisionCode" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
                    .appendTo(container);
        }
    }

    function VariableDropDownEditor(container, options) {
        if (options.model.isNew()) {
            $('<input id="selVariableName" name="' + options.field + '"/>')
                            .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "VarName",
                                dataValueField: "VarId",
                                dataSource: $scope.ABRVariableNamesList
                            });
        }
        else {
            $('<input id="selVariableName" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
                    .appendTo(container);
        }
    }

    function ValueEditor(container, options) {
        $('<input id="txtValue" class="k-textbox" type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------

}]);