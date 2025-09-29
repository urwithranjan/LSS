lssMvcApp.controllerProvider.register("DataExchageEntitiesCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var intEntityId = 0;
    var intDivisionId = 0;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LabelsCommon = commonLssService.getCurrentLabels();

    $scope.EntitiesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Data Exchange - Entities Grid Export', 'EntitiesGrid'));
    $scope.EntitiesGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid 
    $scope.LoadEntitiesGridDataSource = new kendo.data.DataSource({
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
                    url: getAllEntitiesAPI,
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $scope.RelatedEntityDataSourceForNew = jQuery.extend([], result);
                        $scope.RelatedEntityDataSourceForNew.unshift({ "EntityTypeID": 0, "Entity": "Select" });
                        result.unshift({ "EntityTypeID": "0", "Entity": "All" });
                        $scope.RelatedEntityDataSource = result;
                        $("#RelatedEntityDropDown").data("kendoDropDownList").setDataSource($scope.RelatedEntityDataSource);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function () { }
        },
        pageSize: $scope.EntitiesGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "EntityTypeID",
                fields: {
                    DataExchangeConfig: { type: "string" },
                    DivisionDependencyIndicator: { type: "string" },
                    Entity: { type: "string" },
                    EntityTypeID: { type: "number" },
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    // Set Grid Column properties
    $scope.EntitiesGridOptions.columns = [
        { field: "Entity", title: $scope.Labels.Entity, editor: txtEntityEditor },
        {
            field: "DataExchangeConfig", title: $scope.Labels.DataExchangeConfig, editor:
                "<label style='font-weight: 500 !important;' >ON</label> <input name='DataExchangeConfigRadio' type='radio' data-bind='checked:DataExchangeConfig' value='ON'>&nbsp;&nbsp " +
                "<label style='font-weight: 500 !important;' >OFF</label> <input name='DataExchangeConfigRadio' type='radio' data-bind='checked:DataExchangeConfig' value='OFF'>"
        },
        {
            field: "DivisionDependencyIndicator", title: $scope.Labels.DivisionDependency, editor:
                  "<label style='font-weight: 500 !important;' >Y </label> <input name='DivisionDependencyIndicatorRadio' type='radio' data-bind='checked:DivisionDependencyIndicator' value='Y'>&nbsp;&nbsp " +
                  "<label style='font-weight: 500 !important;' >N </label><input name='DivisionDependencyIndicatorRadio' type='radio' data-bind='checked:DivisionDependencyIndicator' value='N'>"
        },
        {
            command: [
                {
                    name: "edit", text: "", imageClass: "k-icon k-edit",
                    text: { edit: " ", cancel: " ", update: " " },
                    click: editEntity
                },
                {
                    name: "Delete", text: "", imageClass: "k-icon k-delete",
                    click: deleteEntity  //add a click event listener on the delete button
                }
            ]
        }
    ];

    function txtEntityEditor(container, options) {
        $('<input id="txtEntityEditor" required validationMessage="Entity is required" class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }

    $scope.EntitiesGridOptions.dataSource = $scope.LoadEntitiesGridDataSource;
    $scope.EntitiesGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.EntitiesGridOptions.autoBind = true;
    $scope.EntitiesGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.EntitiesGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.EntitiesGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.EntitiesGridOptions.edit = function (e) {
        preventAction = true;

        $(".k-grid-header .k-link").click(function (e) {
            var editRow = $('#EntitiesGrid').data('kendoGrid').table.find('.k-grid-edit-row');
            if (typeof editRow !== 'undefined' && editRow.length != 0) {
                e.preventDefault();
                e.stopPropagation();
            }
        });

        //$scope.EntitiesGridOptions.sortable = false;
        var dataItem = $scope.EntitiesGrid.dataItem($('.k-grid-edit-row'));
        if (dataItem.DataExchangeConfig == '' && (typeof dataItem.DivisionDependencyIndicator == 'undefined' || dataItem.DivisionDependencyIndicator == '')) {
            dataItem.DataExchangeConfig = 'ON';
            dataItem.DivisionDependencyIndicator = 'N';
            $("[name='DataExchangeConfigRadio']")[0].checked = true;
            $("[name='DivisionDependencyIndicatorRadio']")[1].checked = true;
        }
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Adding New
            e.preventDefault();
            preventAction = false;
            var dataItem = $scope.EntitiesGrid.dataItem($(e.currentTarget).closest("tr"));
            var entitiy = dataItem.Entity;
            if (entitiy != "") {
                var entityTypeId = dataItem.EntityTypeID;
                var divisionDependentId = dataItem.DivisionDependencyIndicator;
                var dataExchangeConfig = dataItem.DataExchangeConfig;
                $.ajax({
                    url: updateAPIURLWithData(dataExchangeEntitiesAPI, {
                        entityTypeId: -1,
                        divisionDependentId: divisionDependentId,
                        entitiy: entitiy,
                        dataExchangeConfig: dataExchangeConfig
                    }),
                    type: 'POST',
                    success: function (data, textStatus, xhr) {
                        $scope.RefreshGrid('EntitiesGrid');
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }


    function editEntity(e) {
        preventAction = true;
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Editing existing item            
            e.preventDefault();
            preventAction = false;
            var dataItem = $scope.EntitiesGrid.dataItem($(e.currentTarget).closest("tr"));
            var entitiy = $("#txtEntityEditor").val();
            if (entitiy != "") {

                var entityTypeId = dataItem.EntityTypeID;
                var divisionDependentId = dataItem.DivisionDependencyIndicator;
                var dataExchangeConfig = dataItem.DataExchangeConfig;
                $.ajax({
                    url: updateAPIURLWithData(dataExchangeEntitiesAPI, {
                        entityTypeId: entityTypeId,
                        divisionDependentId: divisionDependentId,
                        entitiy: entitiy,
                        dataExchangeConfig: dataExchangeConfig
                    }),
                    type: 'GET',
                    success: function (data, textStatus, xhr) {
                        $scope.RefreshGrid('EntitiesGrid');
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }

    function deleteEntity(e) {
        if (e) {
            e.preventDefault();
        }
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: kendo.format($scope.Labels.DeleteEntityAlertMessage, dataItem.Entity),
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {
                        var entityTypeId = dataItem.EntityTypeID;
                        $.ajax({
                            //url: dataExchangeEntitiesAPI + '?' + $.param({ "entityTypeId": entityTypeId }),
                            url: deleteDataExchangeEntitiesAPI,
                            data: {
                                entityTypeId: entityTypeId
                            },
                            type: 'GET',
                            success: function (data, textStatus, xhr) {
                                $scope.RefreshGrid('EntitiesGrid');
                            },
                            error: function (data, textStatus, xhr) {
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

    $scope.RefreshGrid = function (gridId) {
        $('#' + gridId).data('kendoGrid').dataSource.read();
    }

    /*****************/
    var preventActionEntity = false;

    $scope.EntityDivisionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Data Exchange - Entity Division Relation Grid Export', 'EntityDivisionGrid'));// load Report
    $scope.EntityDivisionGridOptions.pageable.pageSize = 5;
    //Set Datasource for the Grid 
    $scope.LoadEntityDivisionGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },
            read: function (options) {
                var relatedEntity = $('#RelatedEntityDropDown').data("kendoDropDownList").value();
                if (typeof relatedEntity === 'undefined') {
                    relatedEntity = 0;
                }
                else {
                    relatedEntity = parseInt(relatedEntity);
                    if (isNaN(relatedEntity)) {
                        relatedEntity = 0;
                    }
                }
                var divisionId = $('#RelatedDivisionDropDown').data("kendoDropDownList").value();
                if (typeof divisionId === 'undefined') {
                    divisionId = 0;
                }
                else {
                    divisionId = parseInt(divisionId);
                    if (isNaN(divisionId)) {
                        divisionId = 0;
                    }
                }

                $.ajax({
                    url: getRelatedEntitiesDivisionsAPI,
                    dataType: "json",
                    data: {
                        EntityTypeId: relatedEntity,
                        DivisionId: divisionId,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function () { }
        },
        pageSize: $scope.EntityDivisionGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "RuleId",
                fields: {
                    CompanyName: {
                        type: "string",
                        validation: {
                            required: true,
                            customCompanyName: function (input) {
                                if (input.val() == "0") {
                                    return false;
                                }
                                else {
                                    return true;
                                }
                            }
                        }
                    },
                    DataExchangeConfig: { type: "string" },
                    DivisionId: { type: "number" },
                    Entity: {
                        type: "string",
                        validation: {
                            required: true,
                            customEntity: function (input) {

                                if (input.val() == "0") {
                                    return false;
                                }
                                else {
                                    return true;
                                }
                            }
                        }
                    },
                    EntityTypeId: { type: "number" },
                    RuleId: { type: "number" },
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventActionEntity) {
                e.preventDefault();
            }
        }
    });

    // Set Grid Column properties
    $scope.EntityDivisionGridOptions.columns = [
        { field: "Entity", title: $scope.Labels.Entity, editor: entityEditor },
        { field: "CompanyName", title: $scope.Labels.CompanyName, editor: companyNameEditor },
        {
            field: "DataExchangeConfig", title: $scope.Labels.DataExchangeConfig, editor:
                "<label style='font-weight: 500 !important;' >ON</label> <input name='DataExchangeConfigRadioRelation' type='radio' data-bind='checked:DataExchangeConfig' value='ON'> &nbsp;&nbsp " +
                "<label style='font-weight: 500 !important;' >OFF </label> <input name='DataExchangeConfigRadioRelation' type='radio' data-bind='checked:DataExchangeConfig' value='OFF'>"
        },
        {
            command: [{
                name: "edit",
                text: { edit: " ", cancel: " ", update: " " },
                click: editRelation
            },
            {
                name: "Delete", text: "", imageClass: "k-icon k-delete",
                click: deleteRelation  //add a click event listener on the delete button
            }
            ]
        }
    ];
    $scope.EntityDivisionGridOptions.dataSource = $scope.LoadEntityDivisionGridDataSource;
    $scope.EntityDivisionGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.EntityDivisionGridOptions.autoBind = true;
    $scope.EntityDivisionGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.EntityDivisionGridOptions.saveChanges = function () {
        preventActionEntity = false;
    };
    $scope.EntityDivisionGridOptions.cancel = function (e) {
        preventActionEntity = false;
    }
    $scope.EntityDivisionGridOptions.edit = function (e) {
        preventActionEntity = true;
        $(".k-grid-header .k-link").click(function (e) {
            var editRow = $('#EntityDivisionGrid').data('kendoGrid').table.find('.k-grid-edit-row');
            if (typeof editRow !== 'undefined' && editRow.length != 0) {
                e.preventDefault();
                e.stopPropagation();
            }
        });
        var dataItem = $scope.EntityDivisionGrid.dataItem($('.k-grid-edit-row'));
        if (dataItem.DataExchangeConfig == '') {
            dataItem.DataExchangeConfig = 'ON';
            $("[name='DataExchangeConfigRadioRelation']")[0].checked = true;
        }

        $("#CompanyNameCombo").unbind('dataBound');
        $("#CompanyNameCombo").bind('dataBound', function () {
        });

        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Adding New
            preventActionEntity = false;
            e.preventDefault();
            var dataItem = $scope.EntityDivisionGrid.dataItem($(e.currentTarget).closest("tr"));
            var dataExchangeConfig = dataItem.DataExchangeConfig;
            var entityTypeId = parseInt($("#EntityCombo").val());
            var divisionId = parseInt($("#CompanyNameCombo").val());
            if (entityTypeId != 0 && divisionId != 0) {

                $.ajax({
                    url: updateAPIURLWithData(insertEntitiesDivisionRelationAPI, {
                        entityTypeIdPrev: $scope.previousEntityTypeId,
                        divisionIdPrev: $scope.previousDivisionId,
                        entityTypeIdNew: entityTypeId,
                        divisionIdNew: divisionId,
                        dataExchangeConfig: dataExchangeConfig
                    }),
                    type: 'POST',
                    success: function (data, textStatus, xhr) {
                        $scope.previousEntityTypeId = 0;
                        $scope.previousDivisionId = 0;
                        $scope.RefreshGrid('EntityDivisionGrid');
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }

    function editRelation(e) {
        preventActionEntity = true;
        $('.k-grid-update').unbind('click');
        $('.k-grid-update').bind('click', function (e) {
            //Editing existing item
            e.preventDefault();
            preventActionEntity = false;
            var dataItem = $scope.EntityDivisionGrid.dataItem($(e.currentTarget).closest("tr"));
            var ruleId = dataItem.RuleId;
            var dataExchangeConfig = dataItem.DataExchangeConfig;
            var entityTypeId = parseInt($("#EntityCombo").val());
            var divisionId = parseInt($("#CompanyNameCombo").val());
            if (entityTypeId != 0 || divisionId != 0) {

                $.ajax({
                    url: updateAPIURLWithData(updateEntitiesDivisionRelationAPI, {
                        ruleId: ruleId,
                        entityTypeIdPrev: $scope.previousEntityTypeId,
                        divisionIdPrev: $scope.previousDivisionId,
                        entityTypeIdNew: entityTypeId,
                        divisionIdNew: divisionId,
                        dataExchangeConfig: dataExchangeConfig
                    }),
                    type: 'PUT',
                    success: function (data, textStatus, xhr) {
                        $scope.previousEntityTypeId = 0;
                        $scope.previousDivisionId = 0;
                        $scope.RefreshGrid('EntityDivisionGrid');
                    },
                    error: function (data, textStatus, xhr) {
                    }
                });
            }
        });
    }

    // Delete a row
    function deleteRelation(e) {
        if (e) {
            e.preventDefault();
        }
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: kendo.format($scope.Labels.DeleteAlertMessage, dataItem.Entity, dataItem.CompanyName),
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.LabelsCommon.Yes,
                    callback: function () {
                        var entityTypeIdPrev = dataItem.EntityTypeId;
                        var divisionIdPrev = dataItem.DivisionId;
                        $.ajax({
                            url: updateAPIURLWithData(deleteEntitiesDivisionRelationAPI, {
                                entityTypeIdPrev: entityTypeIdPrev,
                                divisionIdPrev: divisionIdPrev
                            }),
                            type: 'DELETE',
                            success: function (data, textStatus, xhr) {
                                $scope.RefreshGrid('EntityDivisionGrid');
                            },
                            error: function (data, textStatus, xhr) {
                            }
                        });
                    }
                },
                No: {
                    label: $scope.LabelsCommon.No,
                    callback: function () {

                    }
                }
            }
        });

    }

    $("#RelatedEntityDropDown").kendoDropDownList({
        autoWidth: true,
        dataSource: $scope.RelatedEntityDataSource,
        dataTextField: "Entity",
        dataValueField: "EntityTypeID",
    });

    // Related Division Dropdown
    $.ajax({
        url: getDivisionListAPI,
        dataType: "json",
        data: {
            iEnvID: Env,
            EmpId: EmployeeId,
        },
        async: false,
        cache: false,
        success: function (result) {
            $scope.RelatedDivisionDataSourceNew = jQuery.extend([], result);
            $scope.RelatedDivisionDataSourceNew.unshift({ "DivisionID": 0, "DivisionName": "Select" });
            result.unshift({ "DivisionID": "0", "DivisionName": "All" });
            $scope.RelatedDivisionDataSource = result;
        },
        error: function (result) {
        }
    });

    $("#RelatedDivisionDropDown").kendoDropDownList({
        autoWidth: true,
        dataSource: $scope.RelatedDivisionDataSource,
        dataTextField: "DivisionName",
        dataValueField: "DivisionID",
    });

    $('#submitButton').bind('click', function () {
        $scope.LoadEntityDivisionGridDataSource.read();
    });

    function entityEditor(container, options) {
        $scope.previousEntityTypeId = options.model.EntityTypeId;
        $('<input id="EntityCombo" required validationMessage = "Entity is required" name="' + options.field + '" data-text-field="Entity" data-value-field="EntityTypeID" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.RelatedEntityDataSourceForNew
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#EntityCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.EntityTypeID === $scope.previousEntityTypeId;
                        });
                    });
                }
            });
        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
    };

    function companyNameEditor(container, options) {
        $scope.previousDivisionId = options.model.DivisionId;
        $('<input id="CompanyNameCombo" required validationMessage = "Company is required" name="' + options.field + '" data-text-field="DivisionName" data-value-field="DivisionID" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataSource: {
                    data: $scope.RelatedDivisionDataSourceNew
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#CompanyNameCombo').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.DivisionID === $scope.previousDivisionId;
                        });
                    });
                }
            });
        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
    };
}]);
