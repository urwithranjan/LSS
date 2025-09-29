(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('AttorneyRatingFactorCtrl', AttorneyRatingFactorCtrl);
    AttorneyRatingFactorCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    var preventAction = false;
    function AttorneyRatingFactorCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();

        commonLssService.setTitle("Attorney Rating Factor");

        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        //var AttorneyRatingFactorLebel = GetScreenLocalizationLabels("AttorneyRatingFactor");// Letter spacific Lebel
        //var commonLebel = GetScreenLocalizationLabels("CommonScreen");// get common Screen label
        var AttorneyRatingFactorLebel = commonLssService.getCurrentLabels();// Letter spacific Lebel
        var LoadAttorneyRatingFactor = null;
        $scope.AttorneyRatingFactorGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Attorney Rating Factor Grid Export', 'AttorneyRatingFactorGrid'));// load Report
        //Bind Datasource
        $scope.LoadAttorneyRatingFactorGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAttorneyRatingFactorAPI,
                        dataType: "json",
                        data: {
                            envId: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            LoadAttorneyRatingFactor = result;
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    var DivisionID = $("#DivisionID").data("kendoComboBox").value();
                    var LOBusCd = $("#LOBusCd").data("kendoComboBox").value();
                    $.ajax({
                        url: updateAttorneyRatingFactorAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            FactorId: options.data.FactorId,
                            ShortDesc: options.data.ShortDesc,
                            LongDesc: options.data.LongDesc,
                            Active: options.data.Active,
                            SequenceNo: options.data.SequenceNo,
                            DivisionId: DivisionID,
                            LOBCode: LOBusCd,
                            AllowNAInd: options.data.AllowNAInd,
                            empId: Empid,

                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#AttorneyRatingFactorGrid").data("kendoGrid");
                                grid.dataSource.read();
                            
                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    var DivisionID = $("#DivisionID").data("kendoComboBox").value();
                    var LOBusCd = $("#LOBusCd").data("kendoComboBox").value();
                    if (options.data.DivisionID == "")
                        options.data.DivisionID = 0;
       
                        $.ajax({
                            url: insertAttorneyRatingFactorAPI,
                            dataType: "json",
                            data: {
                                Envid: _envid,
                                ShortDesc: options.data.ShortDesc,
                                LongDesc: options.data.LongDesc,
                                Active: options.data.Active,
                                SequenceNo: options.data.SequenceNo,
                                DivisionId: DivisionID,
                                LOBCode: LOBusCd,
                                AllowNAInd: options.data.AllowNAInd,
                                empId: Empid,
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AttorneyRatingFactorGrid").data("kendoGrid");
                                grid.dataSource.read();

                            },
                            error: function (result) {

                            }
                        });
             
                },
            },
            pageSize: $scope.AttorneyRatingFactorGridOptions.pageable.pageSize,
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "FactorId",
                    fields: {
                        FactorId: { editable: false, nullable: false },
                        SequenceNo: { editable: true, nullable: false },
                        ShortDesc: { editable: true, nullable: false },
                        LongDesc: { editable: true, nullable: false, maxlength: 1 },
                        Active: { editable: true, nullable: false },
                        AllowNAInd: { editable: true, nullable: false },
                        DivisionID: { editable: true, nullable: false },
                        Division: { editable: true, nullable: false },
                        LOBusCd: {editable: true, nullable: false },
                        LOBDesc: {editable: true, nullable: false},
                 
                    
                    }
                }
            }
        });
        $scope.AttorneyRatingFactorGridOptions.dataSource = $scope.LoadAttorneyRatingFactorGrid;
        //

        $scope.AttorneyRatingFactorGridOptions.columns = [{ field: "ShortDesc", title: AttorneyRatingFactorLebel.shortdesc, editor: ShortDescEditor },
                                                       { field: "LongDesc", title: AttorneyRatingFactorLebel.longdesc, editor: LongDescEditor },
                                                       { field: "Active", title: AttorneyRatingFactorLebel.isactive, editor: ActiveSelectionEditor },
                                                       { field: "SequenceNo", title: AttorneyRatingFactorLebel.sequencenumber,editor:SequenceEditor, attributes: { "class": "textalignright" } },
                                                       { field: "Division", title: AttorneyRatingFactorLebel.division, editor: DivisionDropDownEditor },
                                                       { field: "LOBDesc", title: AttorneyRatingFactorLebel.LOB,  editor: LObDropDownEditor },
                                                       { field: "AllowNAInd", title: AttorneyRatingFactorLebel.AllowNa, editor: AllowNASelectionEditor },

                                                        {
                                                           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                        {
                                                            name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                            click: function (e) {  //add a click event listener on the delete button
                                                               e.preventDefault(e);
                                                                e.stopPropagation(e);
                                                                var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                var dataItem = $('#AttorneyRatingFactorGrid').data('kendoGrid').dataItem(selectedrow);
                                                                bootbox.dialog({
                                                                message: AttorneyRatingFactorLebel.deleteConfirmation + " " + dataItem.ShortDesc,
                                                                    title: AttorneyRatingFactorLebel.MsgTitle,
                                                                    buttons: {
                                                                        Yes: {
                                                                            label: "Yes",
                                                                            callback: function () {
                                                                                $.ajax({
                                                                                    url: deleteAttorneyRatingFactorAPI,
                                                                                    dataType: "json",
                                                                                    data: {
                                                                                        Envid: _envid,
                                                                                        factorid: dataItem.FactorId
                                                                                    },
                                                                                    async: false,
                                                                                    cache: false,
                                                                                    success: function (result) {
                                                                                        var grid = $("#AttorneyRatingFactorGrid").data("kendoGrid");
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
        $scope.AttorneyRatingFactorGridOptions.autoBind = true;
        $scope.AttorneyRatingFactorGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };//for inline editing
        $scope.AttorneyRatingFactorGridOptions.toolbar = [{ name: "create",text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.AttorneyRatingFactorGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }
        $scope.AttorneyRatingFactorGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Attorney Rating Factor Grid Export', 'AttorneyRatingFactorGrid');
            preventAction = false;
         }
        $scope.AttorneyRatingFactorGridOptions.cancel = function (e) {
            preventAction = false;
        }
        //Load Division dropdown while adding 
        function DivisionDropDownEditor(container, options) {
            var Divisiondatasource = null;
            $.ajax({
                url: getCommanDivisionAPI,
                dataType: "json",
                data: {
                    iEnvId: _envid,
                },
                async: false,
                cache: false,
                success: function (result) {
                  result.unshift({ "DivisionID": 0, "Division": "All" });

                    Divisiondatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.Divisiondatasource = new kendo.data.DataSource({
                type: "json",
                data: Divisiondatasource
            });
            
            $('<input id="DivisionID"  name="DivisionID"  data  data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    autoBind: true,
                    placeholder:'All',
                    enabled: $scope.disablegroupflag,
                    dataSource: $scope.Divisiondatasource,
                    dataTextField: "Division",
                    dataValueField: "DivisionID",
        
                }); if (options.model.FactorId == "") {
                    $("#DivisionID").data("kendoComboBox").select(0);
            }
          

        }
        //Load LOb dropdown while adding 
        function LObDropDownEditor(container, options) {
            var Lobdatasource = null;
            $.ajax({
                url: getLOBAPI,
                dataType: "json",
                data: {
                    iEnvId: _envid,
                },
                async: false,
                cache: false,
                success: function (result) {
                    Lobdatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.Lobdatasource = new kendo.data.DataSource({
                type: "json",
                data: Lobdatasource
            });

            $('<input id="LOBusCd" name="LOBusCd"  data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    autoBind: true,
                    placeholder: 'All',
                    dataSource: $scope.Lobdatasource,
                    dataTextField: "LOBDesc",
                    dataValueField: "LOBusCd",
      
                }); if (options.model.FactorId == "") {
                    $("#LOBusCd").data("kendoComboBox").select(0);
                }
        }
        function ActiveSelectionEditor(container, options) {
            if (options.model.FactorId == "") {
                options.model.Active = false
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="Active" id="Y" type="radio" ng-model="Active" ng-disabled="disableActiveOnly" value=true />Yes</label>' +
                            '<label style=\"font-weight: 500 !important;\"><input name="Active" id="N" type="radio" ng-Active="Active" ng-disabled="disableActiveOnly" value=false  />No</label>' +
                        '</label>')
                .appendTo(container);
        }
        function AllowNASelectionEditor(container, options) {
            if (options.model.FactorId == "") {
                options.model.AllowNAInd = "N"
            }
            $('<label class="label-tmpl-radio">' +
                            '<label style=\"font-weight: 500 !important;\"><input name="AllowNAInd" id="Y" type="radio" ng-model="AllowNAInd" ng-disabled="disableActiveOnly" value="Y" />Yes</label>' +
                            '<label style=\"font-weight: 500 !important;\"><input name="AllowNAInd" id="N" type="radio" ng-Active="AllowNAInd" ng-disabled="disableActiveOnly" value="N"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }

        function SequenceEditor(container, options) {
            $('<input type ="number" name="SequenceNo" required  class="k-input k-textbox" style="width: 80%;" data-text-field="0" min="1" data-required-msg="Sequence Number cannot be blank" data-value-field="SequenceNo" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function ShortDescEditor(container, options) {
            $('<input type ="text" name="ShortDesc" required  class="k-input k-textbox" style="width: 80%;" data-text-field="ShortDesc" data-required-msg="Short Description cannot be blank" data-value-field="ShortDesc" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }
        
        function LongDescEditor(container, options) {
            $('<textarea  name="LongDesc"  required  class="k-input k-textbox" style="width: 80%;" data-text-field="LongDesc" width="100%"  data-required-msg="Long Description cannot be blank" data-value-field="LongDesc" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }
        
    }

})();
