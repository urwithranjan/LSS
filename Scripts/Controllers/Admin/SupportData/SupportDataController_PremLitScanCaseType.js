lssMvcApp.controllerProvider.register("SupportData_PremLitScanCaseTypeCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCode = "";

    $scope.gridPremLitScanCaseType_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridPremLitScanCaseType'));
    
    $scope.gridPremLitScanCaseTypeDataSource = new kendo.data.DataSource({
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
                        url: getDDLTemplateDataAPI,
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
                id: "Code",
                fields: {
                    Code: { hidden: true },
                    Des: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridPremLitScanCaseType_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridPremLitScanCaseType_Options.dataSource = $scope.gridPremLitScanCaseTypeDataSource;
    $scope.gridPremLitScanCaseType_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridPremLitScanCaseType_Options.autoBind = false;
    $scope.gridPremLitScanCaseType_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridPremLitScanCaseType_Options.cancel = function (e) { preventAction = false; }
    $scope.gridPremLitScanCaseType_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridPremLitScanCaseType');
        $scope.Labels.Description = "Description";
    }

    $scope.gridPremLitScanCaseType_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, attributes: { "class": "textalignright" }, hidden: true },
       { field: "Des", title: $scope.Labels.Description, editor: descEditor },       
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridPremLitScanCaseType').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {         
            sData = 0 + "##" + dataItem.Des ;
        }
        else if (alterFlag === "U") {
            
                sData = dataItem.Id + '##' + dataItem.Des ;
        }
        else if (alterFlag === "D") {
         
            sData = dataItem.Id + '##' + dataItem.Des;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    function descEditor(container, options) {
        $('<input id="Desc"  required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------

}]);