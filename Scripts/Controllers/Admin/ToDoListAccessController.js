lssMvcApp.controllerProvider.register("ToDoListAccessCtrl", ['$scope', 'commonLssService', '$timeout', '$http', '$route', function ($scope, commonLssService, $timeout, $http, $route) {
    updateTokens();
    var preventAction = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle($scope.Labels.LabelScreenTitle);
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    $scope.ToDoListAccessGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS TO DO List Access Grid Export', 'ToDoListAccessGrid'));


    //Set Datasource for the Grid 
    $scope.LoadToDoListAccessGrid = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                var sortingOrderArr = [];
                if (typeof options.data.sort !== 'undefined' && options.data.sort.length != 0) {
                    sortingOrderArr = [{ Sequence: 1, SortOrder: options.data.sort[0].dir, InvoiceKey: $scope.GridSortData.filter(obj => obj.key == options.data.sort[0].field)[0].Value }];
                }

                $scope.gridFilterData = [];
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.gridFilterData = $scope.filterColumn(options.data.filter);
                }

                $.ajax({
                    url: getToDoListAccessAPI,
                    dataType: "json",
                    data: {
                        EnvID: Env,
                        sortOrder: sortingOrderArr,
                        filterData: $scope.gridFilterData
                    },
                    async: true,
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
                var oToDoListAccessID = 0;
                var oAccessID = $("#AccessNameddl").data("kendoDropDownList").value();
                var oEmployeeID = $("#employeeNameddl").data("kendoDropDownList").value();
                var oFlag = 'I';
                if (ValidateNameEmp(oAccessID, oEmployeeID)) {

                    $.ajax({
                        url: InsertUpdateDeleteToDoTablePermissionsAPI,
                        data: {
                            EnvID: Env,
                            ID: oToDoListAccessID,
                            AccessID: oAccessID,
                            EmpID: oEmployeeID,
                            LastUpdateBy: EmployeeId,
                            Flag: oFlag,

                        },
                        success: function (result) {
                            var dispMessage = result;
                            if (dispMessage == '') {
                                dispMessage = $scope.Labels.SaveSuccessMessage;
                            }
                            bootbox.dialog({ message: dispMessage, title: $scope.Labels.LegalSolutionsSuite });
                            options.success(result);
                            $scope.RefreshGrid();

                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
            },

            update: function (options) {
                
                preventAction = false;
                var oToDoListAccessID = options.data.ToDoListAccessID;
                var oAccessID = $("#AccessNameddl").data("kendoDropDownList").value();
                var oEmployeeID = $("#employeeNameddl").data("kendoDropDownList").value();


                $.ajax({
                    url: InsertUpdateDeleteToDoTablePermissionsAPI,
                    data: {
                        EnvID: Env,
                        ID: oToDoListAccessID,
                        AccessID: oAccessID,
                        EmpID: oEmployeeID,
                        LastUpdateBy: EmployeeId,
                        Flag: 'U',

                    },
                    success: function (result) {
                        
                        var dispMessage = result;
                        if (dispMessage == '') {
                            dispMessage = $scope.Labels.SaveSuccessMessage;
                        }
                        bootbox.dialog({ message: dispMessage, title: $scope.Labels.LegalSolutionsSuite });
                        options.success(result);
                        $scope.RefreshGrid();

                    },
                    error: function (result) {
                        result;
                    }
                });
            }
        },
        schema: {
            model: {
                id: "ToDoListAccessID",
                fields: {
                    ToDoListAccessID: {
                        nullable: false
                    },
                    AccessName: {
                        nullable: false,
                        validation: { required: true },
                    },
                    AccessID: {
                        nullable: false,
                        validation: { required: true },

                    },
                    EmployeeID: {
                        nullable: false,
                        validation: { required: true },

                    },
                    EmployeeName: {
                        nullable: false,
                        validation: { required: true },

                    },
                }

            }
        }
        ,
        pageSize: $scope.ToDoListAccessGridOptions.pageable.pageSize,
        serverSorting: true,
        serverFiltering: true,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    // Set Grid Column properties
    $scope.ToDoListAccessGridOptions.columns = [
                                     { field: "ToDoListAccessID", title: "ToDoListAccessID", hidden: true, menu: false,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "AccessID", title: $scope.Labels.LabelAccess, editor: accessIdEditor, template: '#=AccessName#' ,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}},
                                     { field: "EmployeeID", title: $scope.Labels.LabelEmployee, editor: employeeNameEditor, template: '#=EmployeeName#',attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                      { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], }
    ];

    $scope.ToDoListAccessGridOptions.excelExport = function (e) {
        var sheet = e.workbook.sheets[0];
        var grid = $('#ToDoListAccessGrid').data('kendoGrid');

        for (var i = 1; i < sheet.rows.length; i++) {
            var row = sheet.rows[i];
            var dataItem = grid.dataItem("tbody tr:eq(" + (i - 1) + ")");

            row.cells[0].value = dataItem.AccessName;
            row.cells[1].value = dataItem.EmployeeName;
        }
    }

    // Set Grid Properties
    $scope.ToDoListAccessGridOptions.dataSource = $scope.LoadToDoListAccessGrid;
    $scope.ToDoListAccessGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
}];
    $scope.ToDoListAccessGridOptions.autoBind = true;
    $scope.ToDoListAccessGridOptions.editable = { mode: 'inline' };
    $scope.ToDoListAccessGridOptions.edit = function (e) {
        preventAction = true;

    }

    $scope.ToDoListAccessGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.ToDoListAccessGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.ToDoListAccessGridOptions.dataBound = function () {
        preventAction = false;
        commonLssService.CheckGrid('LSS TO DO List Access Grid Export', 'ToDoListAccessGrid');
    };

    // Build Employee Dropdown
    function employeeNameEditor(container, options) {
        
        if (options.model.ToDoListAccessID == '') {
           
            $('<input id="employeeNameddl" required validationMessage = "Employee name is required" name="' + options.field + '"/>')
               .appendTo(container)
                   .kendoDropDownList({
                       autoBind: false,
                       cache: false,
                       dataTextField: "EmployeeName",
                       dataValueField: "EmployeeID",
                       optionLabel: {
                           EmployeeName: "Please Select...",
                           EmployeeID: "-1"
                       },
                       serverFiltering: true,
                       dataSource: {
                           transport: {
                               read: {
                                   url: getEmpNameAPI,
                                   data: {
                                       EnvID: Env
                                   }
                               }
                           },
                       },


                   });
            $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
        }
        else {
            var employeeId = options.model.EmployeeID;
            $('<input id="employeeNameddl" required validationMessage = "Employee name is required" name="' + options.field + '"/>')
               .appendTo(container)
                   .kendoDropDownList({
                       autoBind: true,
                       cache: false,
                       dataTextField: "EmployeeName",
                       dataValueField: "EmployeeID",
                       serverFiltering: true,
                       dataSource: {
                           transport: {
                               read: {
                                   url: getEmpNameAPI,
                                   data: {
                                       EnvID: Env
                                   }
                               }
                           },
                       },
                       dataBound: function (e) {
                           setTimeout(function () {
                               $('#employeeNameddl').data('kendoDropDownList').select(function (dataItem) {
                                   return dataItem.EmployeeID === employeeId;
                               });
                           });
                       }
                   });
        }
    }

    // Build Access Name Dropdown
    function accessIdEditor(container, options) {
        
        if (options.model.ToDoListAccessID == '') {
          
            $('<input id="AccessNameddl" required validationMessage = "Access name is required" name="' + options.field + '"/>')
           .appendTo(container)
           .kendoDropDownList({
               autoBind: false,
               cache: false,
               dataTextField: "AccessName",
               dataValueField: "ToDoListAccessID",
               optionLabel: {
                   AccessName: "Please Select...",
                   ToDoListAccessID: "-1"
               },
               serverFiltering: true,
               dataSource: {
                   transport: {
                       read: {
                           url: getAccessNameAPI,
                           data: {
                               Envid: Env,
                           },
                       }
                   }
               }
           });
            $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
        }
        else {
            var accessName = options.model.AccessName;
            $('<input id="AccessNameddl" required validationMessage = "Access name is required" name="' + options.field + '"/>')
          .appendTo(container)
          .kendoDropDownList({
              autoBind: true,
              cache: false,
              dataTextField: "AccessName",
              dataValueField: "ToDoListAccessID",
              serverFiltering: true,
              dataSource: {
                  transport: {
                      read: {
                          url: getAccessNameAPI,
                          data: {
                              Envid: Env,
                          },
                      }
                  }
              },
              dataBound: function (e) {
                  setTimeout(function () {
                      $('#AccessNameddl').data('kendoDropDownList').select(function (dataItem) {
                          return dataItem.AccessName === accessName;
                      });
                      if ($('#AccessNameddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                          $('#AccessNameddl').data('kendoDropDownList').select(0);
                      }
                  });
                  $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
              }
          });
        }

    }

    function deleteItem(e) {

        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteAlertMessage,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {
                        var oToDoListAccessID = dataItem.ToDoListAccessID;
                        var oAccessID = dataItem.AccessID;
                        var oEmployeeID = dataItem.EmployeeID;

                        $.ajax({
                            url: InsertUpdateDeleteToDoTablePermissionsAPI,
                            data: {
                                EnvID: Env,
                                ID: oToDoListAccessID,
                                AccessID: oAccessID,
                                EmpID: oEmployeeID,
                                LastUpdateBy: EmployeeId,
                                Flag: 'D',

                            },
                            success: function (result) {
                                var dispMessage = result;
                                if (dispMessage == '') {
                                    dispMessage = $scope.Labels.DeleteSuccessMessage;
                                }

                                showLssNotification('', dispMessage, 'success');
                                //bootbox.dialog({ message: dispMessage, title: $scope.Labels.LegalSolutionsSuite });
                                $scope.RefreshGrid();

                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.LabelNo,
                    callback: function () {

                    }
                }
            }
        });
    }

    function ValidateNameEmp(AccessID, EmpID) {

        if (AccessID < 0 && EmpID < 0) {
            bootbox.alert({ message: $scope.Labels.EmpAccessValidationMessage, title: $scope.Labels.LabelAlert }); 
            return false;
        }
        else if (AccessID < 0 && EmpID >= 0) {
            bootbox.alert({ message: $scope.Labels.AccessValidationMessage, title: $scope.Labels.LabelAlert });
            return false;
        }
        else if (AccessID >= 0 && EmpID < 0) {
            bootbox.alert({ message: $scope.Labels.EmpValidationMessage, title: $scope.Labels.LabelAlert });
            return false;
        }
        else {
            return true;
        }
    }

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#ToDoListAccessGrid").data("kendoGrid");
        grid.dataSource.read();
    };

    $scope.GridSortData = [
        {
            key: "ToDoListAccessID", Value: "to_do_list_access_id"
        },
        {
            key: "AccessID", Value: "access_name"
        },
        {
            key: "AccessName", Value: "access_name"
        },
        {
            key: "EmployeeID", Value: "employee_name"
        },
        {
            key: "EmployeeName", Value: "employee_name"
        }
    ];

    $scope.filterColumn = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GridSortData.filter(obj => obj.key == fValue['field'])[0].Value;
                    if ((data.filters[0].field == "FileDate") || data.filters[0].field == "LatestInvoiceDate" || ((data.filters[0].field == "TrialDate")) || ((data.filters[0].field == "EffectiveDate"))) {
                        data.filters[0].value = kendo.toString(kendo.parseDate(data.filters[0].value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    gridFilter.push({ field: field, operators: fValue['operator'], value: fValue['value'] });
                });
            }
            return gridFilter;
        }
        return null;
    };
}]);