lssMvcApp.controllerProvider.register("RelatedOfficesCtrl", ['$scope', 'commonLssService', '$timeout', '$http', '$route', function ($scope, commonLssService, $timeout, $http, $route) {
    updateTokens();

    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle($scope.Labels.LabelScreenTitle);
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventActionGrid1 = false;
    var preventActionGrid2 = false;
    $scope.OfficesData = '';

    $scope.RelatedOfficeData = '';
    $scope.sortColumnGrid1 = 'related_office_id asc';
    //$scope.sortColumnGrid2 = 'ros.RELATED_OFFICE_ID asc';

    var OffGridData = {
        EnvId: Env,
        sortColumn: $scope.sortColumnGrid1,
    }


    // Related Offices Region
    $scope.OfficeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'OfficeGrid'));

    //Set Datasource for the Office Grid 
    $scope.LoadOfficeGrid = new kendo.data.DataSource({
        type: "json",

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {

                $.ajax({
                    url: getAllOfficeRelationsAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify(OffGridData),
                    async: false,
                    cache: false,
                    success: function (result) {
                        $scope.OfficesData = result;
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });

            },
            create: function (options) {
                preventActionGrid1 = false;
                if (OfficeGridValidation(options)) {
                    var oRelatedOfficeID = options.data.RelatedOfficeID;
                    var oRelatedOfficeName = options.data.RelatedOfficeName.trim();


                    $.ajax({
                        url: officeRelationsInsertUpdateDeleteAPI,
                        data: {
                            EnvID: Env,
                            RelatedOfficeID: 0,
                            RelatedOfficeName: oRelatedOfficeName,
                            EmpID: EmployeeId,
                            Command: 'I'
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                            $scope.RefreshOfficeGrid();
                            $scope.RefreshOfficesddl();
                        },
                        error: function (result) {
                            result;
                        }
                    });
                }

            },
            update: function (options) {
                preventActionGrid1 = false;
                if (OfficeGridValidation(options)) {
                    var oRelatedOfficeID = options.data.RelatedOfficeID;
                    var oRelatedOfficeName = options.data.RelatedOfficeName.trim();


                    $.ajax({
                        url: officeRelationsInsertUpdateDeleteAPI,
                        data: {
                            EnvID: Env,
                            RelatedOfficeID: oRelatedOfficeID,
                            RelatedOfficeName: oRelatedOfficeName,
                            EmpID: EmployeeId,
                            Command: 'U'
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                            $scope.RefreshOfficeGrid();
                            $scope.RefreshOfficesddl();
                        },
                        error: function (result) {
                            result;
                        }
                    });
                }

            },

        },
        pageSize: $scope.OfficeGridOptions.pageable.pageSize,

        schema: {
            model: {
                id: "RelatedOfficeID",
                fields: {
                    RelatedOfficeID: {
                        nullable: false,
                        editable: false,
                        type: "number"
                    },
                    RelatedOfficeName: {
                        nullable: false,
                    },
                    LastUpdatedDTM: {
                        nullable: false,
                    },
                    LastupdatedBy: {
                        nullable: false,
                    },


                }
            }
        },

        requestStart: function (e) { //prevent grid navigation

            if (preventActionGrid1) {
                e.preventDefault();
            }
        }
    });

    // Set Office Grid Column properties
    $scope.OfficeGridOptions.columns = [
                                     { field: "RelatedOfficeID", title: $scope.Labels.LabelRelatedOfficeID, },
                                     { field: "RelatedOfficeName", title: $scope.Labels.LabelRelatedOfficeName, },
                                     { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteOfficeItem }], width: "10%" },


    ];


    // Delete a row
    function deleteOfficeItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteOfficeAlertMessage,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {

                        var oRelatedOfficeID = dataItem.RelatedOfficeID;
                        var oRelatedOfficeName = dataItem.RelatedOfficeName.trim();
                        $.ajax({
                            url: officeRelationsInsertUpdateDeleteAPI,
                            data: {
                                EnvID: Env,
                                RelatedOfficeID: oRelatedOfficeID,
                                RelatedOfficeName: oRelatedOfficeName,
                                EmpID: EmployeeId,
                                Command: 'D'
                            },
                            success: function (result) {
                                preventActionGrid1 = false;
                                //options.success(result);
                                // bootbox.dialog({ message: $scope.Labels.DeleteSuccessMessage, title: $scope.Labels.LabelSuccess });
                                $scope.RefreshOfficeGrid();
                                $scope.RefreshOfficesddl();
                                $scope.RefreshRelationGrid();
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

    function OfficeGridValidation(options) {
        var ReturnVal = true;
        var dupNameCnt = 0;
        var OfficeName = options.data.RelatedOfficeName.trim();
        if (OfficeName != '') {
            // Calculate no of times a field key/Seq is repeated
            angular.forEach($scope.OfficesData, function (value, key) {
                if (options.data.RelatedOfficeName.toUpperCase() == value.RelatedOfficeName.toUpperCase()) {
                    dupNameCnt = dupNameCnt + 1;
                }

            });

            if (dupNameCnt > 0) {
                bootbox.alert({ message: $scope.Labels.DuplicateOfficeFieldMessage, title: $scope.Labels.LabelAlert });
                ReturnVal = false;
            }
        }
        else {
            bootbox.alert({ message: $scope.Labels.BlankFieldMessage, title: $scope.Labels.LabelAlert });
            ReturnVal = false;
        }


        return ReturnVal;
    }

    // Set Office Grid Properties
    $scope.OfficeGridOptions.dataSource = $scope.LoadOfficeGrid;

    $scope.OfficeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.OfficeGridOptions.autoBind = true;
    $scope.OfficeGridOptions.editable = { mode: 'inline' };
    $scope.OfficeGridOptions.edit = function (e) {
        preventActionGrid1 = true;

    }

    $scope.OfficeGridOptions.saveChanges = function () {
        preventActionGrid1 = false;
    };
    $scope.OfficeGridOptions.cancel = function () {
        preventActionGrid1 = false;
    };
    $scope.OfficeGridOptions.dataBound = function () {
        preventActionGrid1 = false;
        commonLssService.CheckGrid('LSS Related offices Grid Export', 'OfficeGrid');
    };


    // Refresh the Office grid on Addition/ deletion of any record
    $scope.RefreshOfficeGrid = function () {
        var grid = $("#OfficeGrid").data("kendoGrid");
        grid.dataSource.read();
    }



    // Relation Region


    // Bind Related Office drop down
    $("#ddlRelOfc").kendoDropDownList({
        autoWidth: true,
        autoBind: true,
        dataSource: {
            type: 'json',
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAllOfficeRelationsAPI,
                        dataType: "json",
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify(OffGridData),
                        async: true,
                        cache: false,
                        success: function (result) {
                            result.unshift({ "RelatedOfficeID": 0, "RelatedOfficeName": "ALL" });
                            options.success(result);
                        },
                        error: function (result) {

                        }

                    });

                }
            }


        },
        dataTextField: "RelatedOfficeName",
        dataValueField: "RelatedOfficeID",
        index: 0

    });

    // Bind Office/ Division Office dropdown
    $("#ddlDivDivOfc").kendoDropDownList({
        autoWidth: true,
        autoBind: true,
        dataSource: {
            type: 'json',
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAllDivisionOfficesAPI,
                        dataType: "json",
                        data: {
                            EnvId: Env,
                        },
                        async: true,
                        cache: false,
                        success: function (result) {
                            result.unshift({ "OfficeID": 0, "OfficeName": "ALL" });
                            options.success(result);
                            $('#ddlDivDivOfc').data("kendoDropDownList").list.width("auto");
                        },
                        error: function (result) {

                        }

                    });

                }
            }


        },
        dataTextField: "OfficeName",
        dataValueField: "OfficeID",
        index: 0

    });


    // Related Offices Region
    $scope.RelationsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'RelationsGrid'));

    //Set Datasource for the Office Grid 
    $scope.LoadRelationsGrid = new kendo.data.DataSource({
        type: "json",

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                var oRelatedOfficeID;
                var oDivisionOfficeID;
                if ($("#ddlRelOfc").data("kendoDropDownList").value() == '')
                    oRelatedOfficeID = 0;
                else
                    oRelatedOfficeID = $("#ddlRelOfc").data("kendoDropDownList").value();

                if ($("#ddlDivDivOfc").data("kendoDropDownList").value() == '')
                    oDivisionOfficeID = 0;
                else
                    oDivisionOfficeID = $("#ddlDivDivOfc").data("kendoDropDownList").value();

                var RelOfficesData = {
                    EnvId: Env,
                    RelatedOfficeID: oRelatedOfficeID,
                    DivisionOfficeID: oDivisionOfficeID,
                    sortColumn: $scope.sortColumnGrid2
                }

                $.ajax({
                    url: getRelatedOfficesAPI,
                    dataType: "json",
                    type: 'POST',
                    contentType: "application/json",
                    data: JSON.stringify(RelOfficesData),
                    async: false,
                    cache: false,
                    success: function (result) {

                        var i = 0;
                        for (i = 0; i < result.length; i++) {
                            result[i].SelectedRelatedOffice.RelatedOfficeID = result[i].SelectedRelatedOffice.RelatedOfficeID.toString();
                            result[i].SelectedOffice.OfficeID = result[i].SelectedOffice.OfficeID.toString();
                            result[i].DivisionID = result[i].DivisionID.toString();
                        }
                        options.success(result);

                    },
                    error: function (result) {

                    }
                });

            },
            create: function (options) {
                preventActionGrid2 = false;
                var oRelatedOfficeID = parseInt($("#RelatedOfcEditddl").data("kendoDropDownList").value());
                var oDivDivOfficeID = parseInt($("#DivDivOfcEditddl").data("kendoDropDownList").value());

                if (relationGridValidation(oRelatedOfficeID, oDivDivOfficeID)) {
                    $.ajax({
                        url: relatedOfficesInsertUpdateDeleteAPI,
                        data: {
                            EnvID: Env,
                            RelatedOfficesID: 0,
                            RelatedOfficeID: oRelatedOfficeID,
                            DivisionOfficeID: oDivDivOfficeID,
                            EmpID: EmployeeId,
                            Command: 'I'
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: $scope.Labels.SaveSuccessMessage, title: $scope.Labels.LabelSuccess });
                            $scope.RefreshRelationGrid();
                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
            },


        },
        pageSize: $scope.RelationsGridOptions.pageable.pageSize,

        schema: {
            model: {
                id: "RelatedOfficesID",
                fields: {
                    RelatedOfficesID: {
                        nullable: false,
                        editable: false,
                    },
                    SelectedRelatedOffice: {
                        defaultValue: {
                            RelatedOfficeID: "-1"
                        }
                    },
                    SelectedOffice: {
                        defaultValue: {
                            OfficeID: "-1"
                        }
                    },
                    DivisionID: {
                        nullable: false,
                        editable: false,
                    },
                    DivisionName: {
                        nullable: false,
                        editable: false,
                    },

                }
            }
        },

        requestStart: function (e) { //prevent grid navigation

            if (preventActionGrid2) {
                e.preventDefault();
            }
        }
    });

    // Set Relations Grid Column properties
    $scope.RelationsGridOptions.columns = [

                                     { field: "SelectedRelatedOffice.RelatedOfficeID", title: $scope.Labels.LabelRelatedOfficeID, width: "14%" },
                                     { field: "SelectedRelatedOffice.RelatedOfficeName", title: $scope.Labels.LabelRelatedOfficeName, editor: editRelatedOffice, },
                                     { field: "SelectedOffice.OfficeID", title: $scope.Labels.LabelOfficeID, width: "10%" },
                                     { field: "SelectedOffice.OfficeName", title: $scope.Labels.LabelOfficeName, editor: editDivDivOffice, },
                                     { field: "DivisionID", title: $scope.Labels.LabelDivisionID, width: "10%" },
                                     { field: "DivisionName", title: $scope.Labels.LabelDivisionName, },
                                     { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteRelationItem }], width: "8%" },


    ];

    function relationGridValidation(oRelatedOfficeID, oDivDivOfficeID) {
        var bError = true;
        var message = "You have not fully completed the entries. Please check your entries." + '<br />' + '<br />';

        if (oRelatedOfficeID == "-1") {
            message = message + "" + "\u2022" + "Related office name cannot be blank. " + '<br />'
            bError = false;
        }
        if (oDivDivOfficeID == "-1") {
            message = message + "" + "\u2022" + "Office name cannot be blank. " + '<br />'
            bError = false;
        }

        if (bError == false) {
            bootbox.alert({ message: message, title: "Alert" })
            message = '';
            return bError;
        }
        return bError;
    }
    
    var RelOffGridData = {
        EnvId: Env,
        sortColumn: "RELATED_OFFICE_ID"
    }
    // Bind/Create Division Dropdown in Edit Mode
    function editRelatedOffice(container, options) {
        ddlDivId = options.model.DivisionID;
        $('<input id="RelatedOfcEditddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "RelatedOfficeName",
                dataValueField: "RelatedOfficeID",
                serverFiltering: true,
                optionLabel: {
                    RelatedOfficeName: "Select--",
                    RelatedOfficeID: "-1"
                },
                dataSource: {
                    type: "json",
                    transport: {
                        read: {
                            url: getAllOfficeRelationsAPI,
                            dataType: "json",
                            type: 'POST',
                            data: {
                                EnvId: Env,
                                sortColumn: "RELATED_OFFICE_ID"
                            }
                        }
                    },
                },
            })
    }


    // Bind/Create Division Dropdown in Edit Mode
    function editDivDivOffice(container, options) {
        ddlDivId = options.model.DivisionID;
        $('<input id="DivDivOfcEditddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "OfficeName",
                dataValueField: "OfficeID",
                serverFiltering: true,
                optionLabel: {
                    OfficeName: "Select--",
                    OfficeID: "-1"
                },
                dataSource: {
                    type: "json",
                    transport: {
                        read: {
                            url: getAllDivisionOfficesAPI,
                            data: {
                                EnvId: Env,
                            }

                        }
                    },
                },
            })
    }


    // Delete a row
    function deleteRelationItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteRelationAlertMessage,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {
                        var oRelatedOfficeID = parseInt(dataItem.SelectedRelatedOffice.RelatedOfficeID);
                        var oDivDivOfficeID = parseInt(dataItem.SelectedOffice.OfficeID);
                        var oRelatedOfficesID = parseInt(dataItem.RelatedOfficesID);

                        $.ajax({
                            url: relatedOfficesInsertUpdateDeleteAPI,
                            data: {
                                EnvID: Env,
                                RelatedOfficesID: oRelatedOfficesID,
                                RelatedOfficeID: oRelatedOfficeID,
                                DivisionOfficeID: oDivDivOfficeID,
                                EmpID: EmployeeId,
                                Command: 'D'
                            },
                            success: function (result) {
                                preventActionGrid2 = false;
                                //options.success(result);
                                // bootbox.dialog({ message: $scope.Labels.DeleteSuccessMessage, title: $scope.Labels.LabelSuccess });
                                $scope.RefreshRelationGrid();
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


    // Set Relation Grid Properties
    $scope.RelationsGridOptions.dataSource = $scope.LoadRelationsGrid;
    $scope.RelationsGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.RelationsGridOptions.autoBind = true;
    $scope.RelationsGridOptions.editable = { mode: 'inline' };
    $scope.RelationsGridOptions.edit = function (e) {
        preventActionGrid2 = true;
        $("#RelationsGrid").find('.k-textbox').css('display', 'none');

    }

    $scope.RelationsGridOptions.saveChanges = function () {
        preventActionGrid2 = false;
    };
    $scope.RelationsGridOptions.cancel = function () {
        preventActionGrid2 = false;
    };
    $scope.RelationsGridOptions.dataBound = function () {
        preventActionGrid2 = false;
        commonLssService.CheckGrid('LSS Relation Grid Export', 'RelationsGrid');
        $("#RelationsGrid").find('.k-grid-edit').css('display', 'none');
    };


    // Refresh the Office grid on Addition/ deletion of any record
    $scope.RefreshRelationGrid = function () {
        var grid = $("#RelationsGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    // Refresh related Offices Dropdown
    $scope.RefreshOfficesddl = function () {
        var ddl = $("#ddlRelOfc").data("kendoDropDownList");
        ddl.dataSource.read();
    }

    // Search Click
    $scope.SearchHome = function () {
        var grid = $("#RelationsGrid").data("kendoGrid");
        grid.dataSource.read();
    }



}]);
