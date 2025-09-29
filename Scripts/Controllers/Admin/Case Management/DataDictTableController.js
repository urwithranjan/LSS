(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('DDTMCtrl', DDTMCtrl);
    DDTMCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    //commonLssService.setTitle("Data Dictionary Table Maintenance");
    function DDTMCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();
        var preventAction = false;
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        $scope.Labels = commonLssService.getCurrentLabels();

        var LoadDDTM = null;

        var bindGridDropdown = false;
        $scope.DDTMGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Data Dictionary Table Maintenance Grid Export', 'DDTMGrid'));// load Report
        //Bind Datasource
        var ddlTableCatSeacrh;
        $scope.LoadDDTMGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetAllDataDictTablesAPI,
                        dataType: "json",
                        data: {
                            TablCat: ddlTableCatSeacrh == undefined ? "" : ddlTableCatSeacrh
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            LoadDDTM = result;
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },

                update: function (options) {

                    preventAction = false;
                    $.ajax({

                        url: updateData_Dict_TablesAPI,
                        dataType: "json",
                        data: {
                            envId: _envid,
                            DataDicTableId: options.data.DATA_DICT_TABLE_ID,
                            tableDescription: options.data.TABLE_DESC,
                            tablecategory: $('#TableCatGrid').data("kendoDropDownList").value(),

                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#DDTMGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {

                        }
                    });
                },
            },
            pageSize: $scope.DDTMGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "DATA_DICT_TABLE_ID",
                    fields: {
                        DATA_DICT_TABLE_ID:
                                {
                                    type: "string" ,
                                    editable: false,
                                    nullable: false
                                },
                        TABLE_NAME:
                            {
                                editable: false,
                                nullable: false
                            },

                        TABLE_DESC:
                       {

                           editable: true,


                       },
                        TABLE_CATEGORY:
                            {
                                //validation: { required: true },
                                editable: true,
                                nullable: false,
                                defaultValue: { UserGroupCd: "" }
                            }

                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            }
        });

        $scope.DDTMGridOptions.saveChanges = function () {
            preventAction = false;
        };
        $scope.DDTMGridOptions.dataBound = datalength;
        function datalength(kendoEvent) {
            preventAction = false;
            commonLssService.CheckGrid('LSS Data Dictionary Table Maintenance Grid Export', 'DDTMGrid');
        }
        $scope.DDTMGridOptions.cancel = function (e) {
            preventAction = false;
        }

        $scope.DDTMGridOptions.dataSource = $scope.LoadDDTMGrid;
        $scope.DDTMGridOptions.edit = function (e) {
            preventAction = true;
        }

        $scope.DDTMGridOptions.columns =
            [{ field: "DATA_DICT_TABLE_ID", title: "DATA_DICT_TABLE_ID", hidden: true},
            { field: "TABLE_NAME", title: $scope.Labels.lblTableName},
            { field: "TABLE_DESC", title: $scope.Labels.lblTableDesc},
            { field: "TABLE_CATEGORY.UserGroupDesc", title: $scope.Labels.lblTableCategory, editor: TableCatGridDropDownEditor, template: "#=TABLE_CATEGORY.UserGroupDesc#" },
            {
                field: "", title: "", template: " <a href='' class='link' ng-click='goTo(\"#=DATA_DICT_TABLE_ID#\"\,\"#=TABLE_NAME#\"\,\"#=TABLE_DESC#\"\,\"#=TABLE_CATEGORY.UserGroupDesc#\")'>View Column Details</a> ", editor: ""
            },
            { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }] }

            ]




        $scope.goTo = function (DATA_DICT_TABLE_ID, TABLE_NAME, TABLE_DESC, TABLE_CATEGORY) {

            var objDataDict =
                {
                    DATA_DICT_TABLE_ID: DATA_DICT_TABLE_ID,
                    TABLE_NAME: TABLE_NAME,
                    TABLE_DESC: TABLE_DESC,
                    TABLE_CATEGORY: TABLE_CATEGORY,

                };

            commonLssService.PanelId = 'DataDictionaryColumnDetail';
            commonLssService.setLetterFormatState({ obj: objDataDict });
            commonLssService.SysName = "Data Dictionary Column Details";

        }


        $scope.DDTMGridOptions.editable = {
            mode: "inline",
            confirmation: false,
            create: true,
        };

        $scope.TableCatDS = {
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTableCategoryCodesAPI,
                        data: {
                            envId: _envid
                        },
                        dataType: "json",
                        success: function (result) {

                            if (!bindGridDropdown)
                                result.unshift({ "UserGroupCd": "", "UserGroupDesc": "All" });
                            else
                                result.unshift({ "UserGroupCd": "", "UserGroupDesc": "Select Table Category" });
                            options.success(result)
                        },
                        error: function (result) {

                            options.error(result);
                        }
                    });
                }
            }
        };

        function TableCatGridDropDownEditor(container, options) {
            bindGridDropdown = true;
            var userGroupDesc = options.model.TABLE_CATEGORY.UserGroupDesc;

            $('<input id="TableCatGrid" required name="' + options.field + '" data-required-msg="Table Category is required"/>')
                    .appendTo(container)
                    .kendoDropDownList({
                        dataTextField: "UserGroupDesc",
                        dataValueField: "UserGroupCd",
                        autoBind: true,
                        serverFiltering: true,
                        dataSource: $scope.TableCatDS,
                        dataBound: function (e) {
                            setTimeout(function () {
                                $('#TableCatGrid').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.UserGroupDesc === userGroupDesc;
                                });
                                if ($('#TableCatGrid').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                    $('#TableCatGrid').data('kendoDropDownList').select(0);
                                }
                            });
                        }
                    });
        }
        $scope.DDTMGridOptions.autoBind = true;

        $scope.search = function (e) {
            ddlTableCatSeacrh = $("#TableCatDropDown").data("kendoDropDownList").value();
            $scope.LoadDDTMGrid.read();
            $scope.DDTMGrid.setDataSource($scope.LoadDDTMGrid);
            $scope.DDTMGrid.dataSource.page(1);

            //var grid = $("#DDTMGrid").data("kendoGrid");
            //grid.dataSource.read();
        }
    }
})();