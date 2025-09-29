lssMvcApp.controllerProvider.register("SupportData_StrategyCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridStrategy_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));
    $scope.gridStrategy_DataSource = new kendo.data.DataSource({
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
                        url: getStrategyDataAPI,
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
                id: "Strategy_Id",
                fields: {
                    Strategy_Id: { hidden: false },
                    Strategy_Desc: { hidden: false },
                    Email_Content_Note: { hidden: false },

                }
            }
        },
        pageSize: $scope.gridStrategy_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });
    
    $scope.gridStrategy_Options.dataSource = $scope.gridStrategy_DataSource;
    $scope.gridStrategy_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridStrategy_Options.autoBind = false;
    $scope.gridStrategy_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
   
    $scope.gridStrategy_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridStrategy');
        $scope.Labels.StrategyDesc = "Description";
        $scope.Labels.StrategyID = "#"
    }
    $scope.gridStrategy_Options.cancel = function (e) {
        preventAction = false;
    }

    $scope.gridStrategy_Options.columns = [
        
        { field: "Strategy_Id", title: "#", attributes: { "class": "textalignright" }, hidden: true, editor: nonEditor },
        { field: "Strategy_Desc", title: "Description", editor: Strategy_DescEditor },
        { field: "Email_Content_Note", title: "Email Content", editor: Strategy_EmailContentEditor },
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
        }
    ];


    function gridDataCreateOrUpdateEvent(flag, options) {

        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridStrategy').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Strategy_Desc;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
      
        if (alterFlag === "I") {
            sData = "0##" + dataItem.Strategy_Desc + "##" + dataItem.Email_Content_Note ;
        }
        else if (alterFlag === "U") {
            sData = dataItem.Strategy_Id + "##" + dataItem.Strategy_Desc + "##" + dataItem.Email_Content_Note;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Strategy_Id + "##" + dataItem.Strategy_Desc;
        }

        return sData;
    }
    function nonEditor(container, options) {
        container.text(options.model[options.field]);
    }

    function Strategy_DescEditor(container, options) {
        $('<input id="Desc"  required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
            .appendTo(container);
    }
    function Strategy_EmailContentEditor(container, options) {
        $('<input id="EmailContent"  class="k-textbox" type="Text" name="' + options.field + '"/>')
            .appendTo(container);
    }

}]);