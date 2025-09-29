lssMvcApp.controllerProvider.register("SupportDataController_NoticeLetterCommentsCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;

    
    $scope.gridNOTICE_LETTER_COMMENTS_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));
    $scope.gridNOTICE_LETTER_COMMENTS_DataSource = new kendo.data.DataSource({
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
                        url: getNoticeLetterCommentsAPI,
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
                    Code: { nullable: false },
                    Des: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Type1: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    UserName: {
                        defaultValue: {
                            UserName: 0
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridNOTICE_LETTER_COMMENTS_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridNOTICE_LETTER_COMMENTS_Options.dataSource = $scope.gridNOTICE_LETTER_COMMENTS_DataSource;
    $scope.gridNOTICE_LETTER_COMMENTS_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridNOTICE_LETTER_COMMENTS_Options.autoBind = false;
    $scope.gridNOTICE_LETTER_COMMENTS_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridNOTICE_LETTER_COMMENTS_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
        if (e.model.isNew() == true && $scope.SelectedTable === 'NOTICE_LETTER_COMMENTS') {
            $("#code").prop("disabled", true);
        }
        if (e.model.isNew() == false) {
            var ddUserName = $("#ddUserName").data("kendoDropDownList");
            ddUserName.select(1);
            ddUserName.trigger("change");
        }
    }
    $scope.gridNOTICE_LETTER_COMMENTS_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridNOTICE_LETTER_COMMENTS');    }
    $scope.gridNOTICE_LETTER_COMMENTS_Options.cancel = function (e) {
        preventAction = false;
    }
     
    $scope.gridNOTICE_LETTER_COMMENTS_Options.columns = [
        { field: "Code", title: $scope.Labels.Code, editor: CodeEditor, attributes: { "class": "textalignright" } },
        { field: "Des", title: $scope.Labels.Description },
        { field: "Type1", title: $scope.Labels.Type },
        { field: "UserName", title: $scope.Labels.UserName, editor: UserNameListEditor },        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
        }
    ];


    function gridDataCreateOrUpdateEvent(flag, options) {

        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridNOTICE_LETTER_COMMENTS').data("kendoGrid");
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

        if (alterFlag === "I") {
            var EmployeeUserName = $("#ddUserName").data("kendoDropDownList").value();
            sData = "0##" + dataItem.Code + "##" + dataItem.Des + '##' + dataItem.Type1 + "##" + EmployeeUserName;
        }
        else if (alterFlag === "U") {
            var EmployeeUserName = $("#ddUserName").data("kendoDropDownList").value();
            sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Des + "##" + dataItem.Type1 + "##" + EmployeeUserName;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Id + "##" + dataItem.Code + "##" + dataItem.Des + "##" + dataItem.Type1 + "##" + EmployeeUserName;
        }
        return sData;
    }

    $scope.UserNameList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getUserNamesAPI,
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

  
    function UserNameListEditor(container, options) {
        var valueToSelect = options.model.UserName;
        $('<input id="ddUserName" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "UserName",
                dataValueField: "Employee_id",
                dataSource: $scope.UserNameList,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ddUserName').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.UserName === valueToSelect;
                        });
                    });
                }
            });
    }

    function nonEditor(container, options) {
        container.text(options.model[options.field]);
    }
    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
            .appendTo(container);
    }

  
}]);