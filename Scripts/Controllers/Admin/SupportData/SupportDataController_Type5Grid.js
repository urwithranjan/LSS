lssMvcApp.controllerProvider.register("SupportData_GridFiveColumnsCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridFiveColumns_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridFiveColumns'));

    $scope.gridFourColumns_DataSource = new kendo.data.DataSource({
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
                        url: getUserGroupCodeDataAPI,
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
                id: "Id",
                fields: {
                    Id: { hidden: true },
                    Code: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Des: { hidden: false },
                    Id1: { hidden: false },
                    Pass: { hidden: false },
                    IsActive: {
                        defaultValue: {
                            text: "Y", value: "Y"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridFiveColumns_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridFiveColumns_Options.dataSource = $scope.gridFourColumns_DataSource;
    $scope.gridFiveColumns_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridFiveColumns_Options.autoBind = false;
    $scope.gridFiveColumns_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridFiveColumns_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridFiveColumns_Options.cancel = function (e) { preventAction = false; }
    $scope.gridFiveColumns_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridFiveColumns'); }
    $scope.gridFiveColumns_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "Des", title: $scope.Labels.Description },
       { field: "Id1", title: $scope.Labels.ID },
       { field: "Pass", title: $scope.Labels.Pass },
       { field: "IsActive", title: $scope.Labels.IsActive, editor: IsActiveDropDownEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridFiveColumns').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Code;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var isActiveStatus = '';
        if (alterFlag !== "D") {
            if ($("#ddIsActive").data("kendoDropDownList") !== null)
                isActiveStatus = $("#ddIsActive").data("kendoDropDownList").value();
        }
        if (alterFlag === "I")
            sData = dataItem.Code + "##" + dataItem.Des + "##" + dataItem.Id1 + "##" + dataItem.Pass + "##" + isActiveStatus;
        else if (alterFlag === "U")
            sData = dataItem.Code + "##" + dataItem.Des + "##" + dataItem.Id1 + "##" + dataItem.Pass + "##" + isActiveStatus;
        else if (alterFlag === "D")
            sData = dataItem.Code + "##" + dataItem.Des + "##" + dataItem.Id1 + "##" + dataItem.Pass;
        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.IsActiveList = [{ text: "Y", value: "Y" },
                { text: "N", value: "N" }]

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function IsActiveDropDownEditor(container, options) {
        var valueToSelect = options.model.IsActive;
        $('<input id="ddIsActive" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.IsActiveList,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddIsActive').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    //--------------- END - edit templates ----------------------
}]);