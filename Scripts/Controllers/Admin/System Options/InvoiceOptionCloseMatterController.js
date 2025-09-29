lssMvcApp.controllerProvider.register("InvoiceOptionCloseMatterCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Invoice Options for Closed Matters");
    var _envid = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;

    $scope.InvoiceOptionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Mail Configuration Grid Export', 'InvoiceOptionGrid'));
    
    ////Bind Datasource

    $scope.LoadInvoiceOptionGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetInvoiceOptionsForCloseMatterAPI,
                    dataType: "json",
                    data: {
                        envId: _envid,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        $scope.objData = result;
                        options.success(result);
                    },
                    error: function (result) {
                       
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                if (CheckDuplicateValues(options, 'U')) {
                    UpdateInvoiceOptionsCloseMatter(options);
                }               

            },
            create: function (options) {

                preventAction = false;
                if (CheckDuplicateValues(options, 'I')) {
                    InsertInvoiceOptionsCloseMatter(options);
                }

            },
        },
        pageSize: $scope.InvoiceOptionGridOptions.pageable.pageSize,
        // pageSize: 20,
        schema: {
            model: {
                id: "ID",
                fields: {
                    ID: {
                        nullable: false,
                    },
                    DivisionID: { editable: true, nullable: false },
                    DivisionName: { editable: true, nullable: false },
                    DivisionOfficeID: { editable: true, nullable: false },
                    OfficeName: { editable: true, nullable: false },
                    LineOfBusinessCD: { editable: true, nullable: false },
                    LineOfBusinessName: { editable: true, nullable: false },
                    CheckClosedStatus: { editable: true, nullable: false, defaultValue: "Matter", },
                    Action: { editable: true, defaultValue: "Warning", nullable: false },
                    ClosedDays: { editable: true, nullable: true , defaultValue:0},



                }
            }
        },
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.InvoiceOptionGridOptions.dataSource = $scope.LoadInvoiceOptionGrid;
    $scope.InvoiceOptionGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];


    $scope.InvoiceOptionGridOptions.columns = [{ field: "ID", hidden: true, title: "ID", },
                                                   { field: "DivisionName", title: $scope.Labels.lblDivisionID, editor: divisionDropDownEditor, template: '#=DivisionName#', },
                                                   { field: "OfficeName", title: $scope.Labels.lblDivisionOfficeID, editor: divisionOfficeDropDownEditor, template: '#=OfficeName#', },
                                                   { field: "LineOfBusinessName", title: $scope.Labels.lblLineOfBusinessID, editor: divisionLOBDropDownEditor, template: '#=LineOfBusinessName#', },
                                                   { field: "CheckClosedStatus", title: $scope.Labels.lblClosedStatus, editor: StatusDropDownEditor, template: "#=CheckClosedStatus#", },
                                                   { field: "Action", title: $scope.Labels.lblAction, editor: ActionDropDownEditor, template: "#=Action#", },
                                                   { field: "ClosedDays", title: $scope.Labels.lblDays,editor: DaysNumericEditor, template: "#=ClosedDays#" },
                                                   {
                                                       command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                    {
                                                        name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                        click: function (e) {  //add a click event listener on the delete button
                                                            event.preventDefault();
                                                            event.stopPropagation();
                                                            var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                            var dataItem = $('#InvoiceOptionGrid').data('kendoGrid').dataItem(selectedrow);
                                                            bootbox.dialog({
                                                                message: $scope.Labels.DeleteInvoiceOptions + "?",
                                                                //title: UserGroupOptionLebel.MsgTitle,
                                                                title: $scope.Labels.InvoiceOptionForClosedMatters,
                                                                buttons: {
                                                                    Yes: {
                                                                        label: "Yes",
                                                                        callback: function () {
                                                                            $.ajax({
                                                                                url: DeleteInvoiceOptionsForCloseMatterAPI,
                                                                                dataType: "json",
                                                                                data: {
                                                                                    Envid: _envid,
                                                                                    ID: dataItem.ID
                                                                                },
                                                                                async: false,
                                                                                cache: false,
                                                                                success: function (result) {
                                                                                    var grid = $("#InvoiceOptionGrid").data("kendoGrid");
                                                                                    grid.dataSource.read();
                                                                                },
                                                                                error: function (result) {

                                                                                }
                                                                            });
                                                                        }
                                                                    },
                                                                    NO: {
                                                                        label: "No"
                                                                    }
                                                                }
                                                            });

                                                        }
                                                    }
                                                       ]
                                                   }
    ];

    $scope.InvoiceOptionGridOptions.autoBind = true;
    $scope.InvoiceOptionGridOptions.editable = {  mode: 'inline',    };//for inline editing


    // Bind/Create Division Dropdown in Edit Mode
    function divisionDropDownEditor(container, options) {
        ddlDivId = options.model.DivisionID;
        $('<input id="Divisionddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "Division",
                dataValueField: "DivisionID",
                serverFiltering: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getLetterFormatDivisionDataAPI,
                            data: {
                                Envid: _envid,
                                Empid: EmployeeId
                            }

                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({ Division: "All", DivisionID: "0" });
                       
                       // $('#Divisionddl').data("kendoDropDownList").bind('change', $scope.DivisionDropDownOnChange);
                       // $('#Divisionddl').trigger('change');
                    }
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#Divisionddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.DivisionID === $scope.divisionID;
                        });
                        if ($('#Divisionddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#Divisionddl').data('kendoDropDownList').select(0);
                        }

                        
                    });
                    
                },
                change: function (e) {
                    
                    $scope.DivisionIdDropDownOnChange();
                    //var value = this.value();
                    // Use the value of the widget
                }
                
            });
    }

    $scope.DivisionIdDropDownOnChange = function () {
       
        $scope.SelectedDivisionID = $('#Divisionddl').data("kendoDropDownList").value();
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLOBDivisionAPI,
                        data: {
                            iEnvid: _envid,
                            iMatterId: -1,
                            iDivision: $scope.SelectedDivisionID
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ Description: "All", Code: "0" });
                            options.success(result)
                        },
                        error: function (result) {
                            options.error(result);
                        }
                                     
                    });
                }
            }

        });

        $('#DivisionLobddl').data("kendoDropDownList").setDataSource(dataSource);
        $('#DivisionLobddl').data("kendoDropDownList").refresh();

        var dataSourceOfc = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getDivisionOfficeAPI,
                        data: {
                            Envid: _envid,
                            DivisionId: $scope.SelectedDivisionID,
                            Empid: EmployeeId
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "Office": "All", "OfficeID": 0 });
                            options.success(result)
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }

        });
        $('#DivisionOfficeddl').data("kendoDropDownList").setDataSource(dataSourceOfc);
        $('#DivisionOfficeddl').data("kendoDropDownList").refresh();
    }



    function divisionOfficeDropDownEditor(container, options) {
        ddlDivId = options.model.DivisionID == "" ? 0 : options.model.DivisionID;
        $('<input id="DivisionOfficeddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "Office",
                dataValueField: "OfficeID",
                serverFiltering: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getDivisionOfficeAPI,
                            data: {
                                Envid: _envid,
                                DivisionId: ddlDivId,
                                Empid: EmployeeId
                            }

                        }
                    },
                    requestEnd: function (e) {
                        
                        e.response.unshift({ Office: "All", OfficeID: "0" });
                    }
                },
                dataBound: function (e) {
                    setTimeout(function () {
                      
                        $('#DivisionOfficeddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.OfficeID === $scope.divisionOfficeID;
                        });
                        if ($('#DivisionOfficeddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#DivisionOfficeddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    function divisionLOBDropDownEditor(container, options) {
       
        ddlDivId = options.model.DivisionID == "" ? 0 : options.model.DivisionID;
        $('<input id="DivisionLobddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Code",
                serverFiltering: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getLOBDivisionAPI,
                            data: {
                                iEnvid: _envid,
                                iMatterId: -1,
                                iDivision: ddlDivId
                            }

                        }
                    },
                    requestEnd: function (e) {
                       
                        e.response.unshift({ Description: "All", Code: "0" });
                    }
                },
                dataBound: function (e) {
                    setTimeout(function () {
                     
                        $('#DivisionLobddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.Code === $scope.lineOfBusinessCD;
                        });
                        if ($('#DivisionLobddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#DivisionLobddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    // Define data Source for Company Type dropdown
    var ClosedStatusData = [{ CheckClosedStatusCD: 'Matter', CheckClosedStatusName: 'Matter' },
                 { CheckClosedStatusCD: 'Claim', CheckClosedStatusName: 'Claim' }]

    // Bind/Create Company Type Dropdown in Edit Mode
    function StatusDropDownEditor(container, options) {
        $('<input id="CheckClosedStatusddl" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "CheckClosedStatusName",
                dataValueField: "CheckClosedStatusCD",
                autoBind: true,
                dataSource: ClosedStatusData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#CheckClosedStatusddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.CheckClosedStatusCD === $scope.CheckClosedStatus;
                        });
                        if ($('#CheckClosedStatusddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#CheckClosedStatusddl').data('kendoDropDownList').select(0);
                        }
                    });
                },
                change: function (e) {
                    if ($('#CheckClosedStatusddl').data('kendoDropDownList').value() == 'Claim' || $('#Actionddl').data('kendoDropDownList').value() == 'Warning') {
                        $("#ClosedDays").data("kendoNumericTextBox").value(0);
                        $("#ClosedDays").data("kendoNumericTextBox").enable(false);
                    }
                    else {
                        $("#ClosedDays").data("kendoNumericTextBox").enable(true);
                    }

                 }
            });
    }

    // Define data Source for Company Type dropdown
    var ActionData = [{ ActionDataCD: 'Error', ActionDataName: 'Error' }, { ActionDataCD: 'Warning', ActionDataName: 'Warning' }, { ActionDataCD: 'No Warning', ActionDataName: 'No Warning' }, ]

    // Bind/Create Company Type Dropdown in Edit Mode
    function ActionDropDownEditor(container, options) {
        $('<input id="Actionddl" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "ActionDataName",
                dataValueField: "ActionDataCD",
                autoBind: true,
                dataSource: ActionData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#Actionddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.ActionDataCD === $scope.Action;
                        });
                        if ($('#Actionddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#Actionddl').data('kendoDropDownList').select(0);
                        }
                    });
                },
                change: function (e) {
                    if ($('#Actionddl').data('kendoDropDownList').value() == 'Warning' || $('#CheckClosedStatusddl').data('kendoDropDownList').value() == 'Claim') {
                        $("#ClosedDays").data("kendoNumericTextBox").value(0);
                        $("#ClosedDays").data("kendoNumericTextBox").enable(false);
                    }
                    else {
                        $("#ClosedDays").data("kendoNumericTextBox").enable(true);
                    }
                   
                }
            });
    }

    
    function DaysNumericEditor(container, options) {
        $('<input id="' + options.field + '" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoNumericTextBox({
                format: "#",
                min: 0,
                decimals: 0,
                spinners: false
            });
    };


    function UpdateInvoiceOptionsCloseMatter(options) {
      
        var ID = options.data.ID;
        var ServerApiUrl = options.data.ApiUrl;
        //var MailTypeID = options.data.MailType;
        $.ajax({
            url: UpdateInvoiceOptionsForCloseMatterAPI,
            dataType: "json",
            data: {
                Envid: _envid,
                ID: ID,
                DivisionID: options.data.DivisionID == "" ? 0 : options.data.DivisionID,
                DivisionOfficeID: options.data.DivisionOfficeID == "" ? 0 : options.data.DivisionOfficeID,
                LOBID: options.data.LineOfBusinessCD == "" ? 0 : options.data.LineOfBusinessCD,
                CheckClosedStatus: options.data.CheckClosedStatus,
                ClosedDays: options.data.ClosedDays,
                Action: options.data.Action,
                UpdatedBy: EmployeeId,

            },
            async: false,
            cache: false,
            success: function (result) {
                options.success(result);
                $scope.RefreshGrid();


            },
            error: function (result) {

            }
        });

    }

    function InsertInvoiceOptionsCloseMatter(options) {
        if (options.data.ClosedDays == null) options.data.ClosedDays = 0;
        $.ajax({
            url: InsertInvoiceOptionsForCloseMatterAPI,
            dataType: "json",
            data: {
                Envid: _envid,
                DivisionID: options.data.DivisionID == "" ? 0 : options.data.DivisionID,
                DivisionOfficeID: options.data.DivisionOfficeID == "" ? 0 : options.data.DivisionOfficeID,
                LOBID: options.data.LineOfBusinessCD == "" ? 0 : options.data.LineOfBusinessCD,
                CheckClosedStatus: options.data.CheckClosedStatus,
                ClosedDays: options.data.Action == "Warning" ? 0 : options.data.ClosedDays,
                Action: options.data.Action,
                UpdatedBy: EmployeeId,
            },
            async: false,
            cache: false,
            success: function (result) {
                options.success(result);
                $scope.RefreshGrid();

            },
            error: function (result) {

            }
        });

    }

    $scope.InvoiceOptionGridOptions.edit = function (e) {

        if (e.model.isNew() != true) {
            $scope.CheckClosedStatus = $scope.objData.filter(o=> o.ID == e.model.ID)[0].CheckClosedStatus;//e.model.CheckClosedStatus;
            $scope.divisionID = e.model.DivisionID;
            $scope.Action = $scope.objData.filter(o=> o.ID == e.model.ID)[0].Action;
            $scope.divisionOfficeID = e.model.DivisionOfficeID;
            $scope.lineOfBusinessCD = e.model.LineOfBusinessCD;
        }
        else {
            $scope.CheckClosedStatus = "Matter";
            $scope.divisionID = 0;
            $scope.Action = "Warning";
            $scope.divisionOfficeID = 0;
            $scope.lineOfBusinessCD = 0;
        }

        preventAction = true;
    }
    // Delete a row
    $scope.InvoiceOptionGridOptions.cancel = function (e) {
        preventAction = false;
    }

    $scope.InvoiceOptionGridOptions.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS User Group Processing Option Grid Export', 'InvoiceOptionGrid');
    }

   
    function CheckDuplicateValues(options, mode) {
    
        var returnValue = true;
        var dupRecCnt = 0;
        $scope.SelectedDivisionID = $('#Divisionddl').data("kendoDropDownList").value();
        $scope.divisionOfficeID = $('#DivisionOfficeddl').data("kendoDropDownList").value();
        $scope.lineOfBusinessCD = $('#DivisionLobddl').data("kendoDropDownList").value();

        options.data.LineOfBusinessCD = $scope.lineOfBusinessCD == "" ? "0" : $scope.lineOfBusinessCD;
        options.data.DivisionOfficeID = $scope.divisionOfficeID == "" ? "0" : $scope.divisionOfficeID;
        options.data.DivisionID = $scope.SelectedDivisionID == "" ? "0" : $scope.SelectedDivisionID;
        var CurrLOB = options.data.LineOfBusinessCD == "" ? "0" : options.data.LineOfBusinessCD;
        var CurrDivOff = options.data.DivisionOfficeID == "" ? "0" : options.data.DivisionOfficeID;
        var CurrDiv = options.data.DivisionID == "" ? "0" : options.data.DivisionID;
        // Calculate no of times data is repeated
        angular.forEach($scope.objData, function (value, key) {
            
            var CurrentRow = CurrLOB + CurrDivOff + CurrDiv;
            var NewRow = value.LineOfBusinessCD + value.DivisionOfficeID + value.DivisionID;

            if (CurrentRow == NewRow && options.data.ID != value.ID) {
                dupRecCnt = dupRecCnt + 1;
            }

        });
        if (dupRecCnt >= 1) {
            showLssNotification('', $scope.Labels.DupValidMsg + ' ' + $scope.Labels.lblDivisionID + ':' + CurrDiv + ', ' + $scope.Labels.lblDivisionOfficeID + ':' + CurrDivOff + ', ' + $scope.Labels.lblLineOfBusinessID + ':' + CurrLOB, 'warning');
            return false;
        }

        return returnValue;

    }

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#InvoiceOptionGrid").data("kendoGrid");
        grid.dataSource.read();
    }

}]);