
lssMvcApp.controllerProvider.register("DataDictColumnDetailCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();
    $('body').scrollTop(0);
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.DataDictTableID = commonLssService.getLetterFormatState().obj.DATA_DICT_TABLE_ID;
    $scope.TableName = commonLssService.getLetterFormatState().obj.TABLE_NAME;
    $scope.TableCategory = commonLssService.getLetterFormatState().obj.TABLE_CATEGORY;



    $scope.DataDictColumnGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Data Dictionary Column Details Grid Export', 'DataDictColumnGrid'));
    $scope.LoadDataDictColumnGrid = new kendo.data.DataSource({

        type: "json",
        transport: {

            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },

            read: function (options) {
              
                $.ajax({
                    url: GetAllDataDictColumnsAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        TableId: $scope.DataDictTableID,

                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                     
                        options.success(result);

                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            },

            update: function (options) {
                
                preventAction = false;
                $.ajax({
                    url: updateData_Dict_ColumnsAPI,
                    data: {
                        envId: Env,
                        DataDictColumnId: options.data.DATA_DICT_COLUMN_ID,
                        DataDictTableId: $scope.DataDictTableID,
                        ColumnDesc: options.data.COLUMN_DESC,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                       
                        var grid = $("#DataDictColumnGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {

                    }
                });

            },


        },

        pageSize: $scope.DataDictColumnGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
        schema: {
            model: {
                id: "DATA_DICT_COLUMN_ID",
                fields: {
                    DATA_DICT_TABLE_ID:
                        {
                            editable: false,
                            nullable: false
                        },
                    DATA_DICT_COLUMN_ID:
                       {
                           editable: false,
                           nullable: false
                       },
                    COLUMN_NAME:
                        {
                            editable: false,
                            nullable: false,

                        },
                    COLUMN_DESC:
                        {
                            editable: true,
                        }
                }
            }
        }
    });

    $scope.DataDictColumnGridOptions.dataSource = $scope.LoadDataDictColumnGrid;
    $scope.DataDictColumnGridOptions.dataBound = datalength;
    $scope.DataDictColumnGridOptions.autobind = true;
    $scope.DataDictColumnGridOptions.editable = {
        mode: "inline",
        confirmation: false

    };

    $scope.DataDictColumnGridOptions.columns = [
               { field: "COLUMN_NAME", title: $scope.Labels.lblColumnName, },
               { field: "COLUMN_DESC", title: $scope.Labels.lblDescription, },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }], title: "", width: "150px" }
    ];



    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Data Dictionary Column Details Grid Export', 'DataDictColumnGrid');

    }

    $scope.DataDictColumnGridOptions.edit = function (e) {
        preventAction = true;

    };

    $scope.DataDictColumnGridOptions.saveChanges = function () {
        preventAction = false;
    };

    $scope.DataDictColumnGridOptions.cancel = function () {
        preventAction = false;
    };


    $scope.DataDictionaryHeaderpage = function () {
        commonLssService.PanelId = 'DataDictionaryTableMaintenance';
        commonLssService.SysName = "Data Dictionary Table Maintenance";
    }


}]);