(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('MatterProcessingCtrl', MatterProcessingCtrl);
    MatterProcessingCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    function MatterProcessingCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();
        commonLssService.setTitle("Matter Processing");
        var preventAction = false;
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        var MatterProcessionOptionLebel;// Letter spacific Lebel
        //MatterProcessionOptionLebel = GetScreenLocalizationLabels("MatterProcessionOption");// Letter spacific Lebel
        //var commonLebel = GetScreenLocalizationLabels("CommonScreen");// get common Screen label
        $scope.Labels = MatterProcessionOptionLebel = commonLssService.getCurrentLabels();
        $scope.MatterProcessingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Matter Processing Option Grid Export', 'MatterProcessingGrid'));// load Report
        //Bind Datasource
        $scope.searchMatterId = "";
        $scope.loadGrid = function () {
            var message = '<br />';// = "Form Message:" + '<br />' + '<br />'
            if (isNumeric($scope.searchMatterId) == false) {
                message = message + "" + "\u2022" + " Please enter integer value of Matter ID.!" + '<br />'
                bootbox.alert({
                    message: message, title: "Alert"
                })
                message = '';
                return false;

            }
            else {
                $scope.MatterProcessingGridOptions.dataSource.read();
            }
        }
        function getMatterProcessingOptionsData() {
            var MatterProcessingData = null;
            var matterid = 0;
            if ($scope.searchMatterId != "")
                matterid = $scope.searchMatterId;
            $.ajax({
                url: getMatterProcessingOptionsAPI,
                dataType: "json",
                data: {
                    envId: _envid,
                    Matterid: matterid,
                },
                async: false,
                cache: false,
                success: function (result) {
                     
                    MatterProcessingData = result;
                },
                error: function (result) {
                    alert(result);
                }
            });
            return MatterProcessingData;

        }

        $scope.LoadMatterProcessingGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    //  $scope.searchMatterId = 0;
                    options.success(getMatterProcessingOptionsData());
                },

                update: function (options) {
                     
                    preventAction = false;
                    var divisionid = $("#DivisionID").data("kendoDropDownList").value();
                    var officeid = $("#OfficeID").data("kendoDropDownList").value();
                    var LineOfBusinessCd = $("#LOBDrop").data("kendoDropDownList").value();

                    if (divisionid == "")
                        divisionid = 0;
                    if (officeid == "")
                        officeid = 0;

                    if (LineOfBusinessCd == "")
                        LineOfBusinessCd = ""

                    if (options.data.MatterId == 'ALL')
                        options.data.MatterId = 0

                    if (CheckDuplicateMatterOptions(options, officeid, divisionid, LineOfBusinessCd)) {
                        $.ajax({
                            url: updateMatterOptionsAPI,
                            dataType: "json",
                            data: {
                                Envid: _envid,
                                MatterOptionId: options.data.MatterProcessingOptionId,
                                divisionId: divisionid,
                                officeid: officeid,  // options.data.OfficeData.OfficeID,
                                firmid: options.data.FirmId,
                                matterid: options.data.MatterId,
                                claimInd: options.data.ClaimsInterfaceExistsInd,
                                planningInd: options.data.PlanningRequiredInd,
                                staffingInd: options.data.StaffingRequiredInd,
                                budgetInd: options.data.BudgetRequiredInd,
                                settlementInd: options.data.SettlementStatusRequired,
                                attorneyInd: options.data.AttorneyRatingRequired,
                                matterdays: options.data.MatterManagementDays,
                                empId: Empid,
                                lobCD: LineOfBusinessCd

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#MatterProcessingGrid").data("kendoGrid");
                                grid.dataSource.read();

                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                create: function (options) {
                    preventAction = false;
                    var officeIDdropdown = $("#OfficeID").data("kendoDropDownList");
                    var officeid = officeIDdropdown.value();
                    var DivisionIDdropdown = $("#DivisionID").data("kendoDropDownList");
                    var divisionid = DivisionIDdropdown.value();

                    var lobdropdown = $("#LOBDrop").data("kendoDropDownList");
                    var LineOfBusinessCd = lobdropdown.value();

                    if (options.data.MatterId == 'ALL')
                        options.data.MatterId = 0;
                    if (options.data.FirmId == "")
                        options.data.FirmId = 0;
                    if (options.data.OfficeID == 'ALL')
                        options.data.OfficeID = 0;
                    if (divisionid == "")
                        divisionid = 0
                    if (officeid == "")
                        officeid = 0

                   


                    if (CheckDuplicateMatterOptions(options, officeid, divisionid, LineOfBusinessCd)) {
                        $.ajax({
                            url: insertMatterOptionsAPI,
                            dataType: "json",
                            data: {
                                Envid: _envid,
                                divisionId: divisionid,
                                officeid: officeid,
                                firmid: options.data.FirmId,
                                matterid: options.data.MatterId,
                                claimInd: options.data.ClaimsInterfaceExistsInd,
                                planningInd: options.data.PlanningRequiredInd,
                                staffingInd: options.data.StaffingRequiredInd,
                                budgetInd: options.data.BudgetRequiredInd,
                                settlementInd: options.data.SettlementStatusRequired,
                                attorneyInd: options.data.AttorneyRatingRequired,
                                matterdays: options.data.MatterManagementDays,
                                empId: Empid,
                                lobCD: LineOfBusinessCd
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#MatterProcessingGrid").data("kendoGrid");
                                grid.dataSource.read();

                            },
                            error: function (result) {

                            }
                        });
                    }

                },
            },
            pageSize: $scope.MatterProcessingGridOptions.pageable.pageSize,
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            },
            schema: {
                model: {
                    id: "MatterProcessingOptionId",
                    fields: {
                        MatterProcessingOptionId: { editable: false, nullable: false },
                        FirmId: { editable: true, nullable: false },
                        FirmName: { editable: true, nullable: false },
                        MatterId: { editable: false, nullable: false, defaultValue: "ALL" },
                        MatterName: { editable: true, nullable: false },
                        ClaimsInterfaceExistsInd: { editable: true, nullable: false },
                        StaffingRequiredInd: { editable: true, nullable: false },
                        BudgetRequiredInd: { editable: true, nullable: false },
                        PlanningRequiredInd: { editable: true, nullable: false },
                        SettlementStatusRequired: { editable: true, nullable: false },
                        AttorneyRatingRequired: { editable: true, nullable: false },
                        MatterManagementDays: { editable: true, nullable: false, defaultValue: 0 },
                        DivisionID: { editable: true, nullable: false },
                        Division: { editable: true, nullable: false },
                        Office: { editable: true, nullable: false },
                        OfficeID: { editable: true, nullable: false },
                        DivisionLineBusinessCD: { editable: true, nullable: false },
                        DivisionLineBusinesssDesc: { editable: true, nullable: false }
                    }
                }
            }
        });
        $scope.MatterProcessingGridOptions.dataSource = $scope.LoadMatterProcessingGrid;
        //

        $scope.MatterProcessingGridOptions.columns = [{ field: "Division", title: MatterProcessionOptionLebel.Division, editor: DivisionDropDownEditor },
                                                       { field: "DivisionID", title: " DivisionID", hidden: true, menu: false },
                                                       { field: "Office", title: MatterProcessionOptionLebel.DivisionOffice, editor: OfficeDropDownEditor },
                                                       { field: "OfficeID", title: " DivisionID", hidden: true, menu: false },
                                                       { field: "DivisionLineBusinesssDesc", title: MatterProcessionOptionLebel.DivisionLineBusinesssDesc, editor: LOBDropDownEditor },
                                                       { field: "DivisionLineBusinessCD", title: " Division Line Business CD", hidden: true, menu: false },
                                                       { field: "MatterId", title: MatterProcessionOptionLebel.MatterId },
                                                       { field: "ClaimsInterfaceExistsInd", title: MatterProcessionOptionLebel.claimexist, editor: ClaimsInterfaceSelectionEditor },
                                                       { field: "PlanningRequiredInd", title: MatterProcessionOptionLebel.Planningreq, editor: PlanningSelectionEditor },
                                                       { field: "StaffingRequiredInd", title: MatterProcessionOptionLebel.staffingreq, editor: StaffingSelectionEditor },
                                                       { field: "BudgetRequiredInd", title: MatterProcessionOptionLebel.Budgetreq, editor: BudgetSelectionEditor },
                                                       { field: "MatterManagementDays", title: MatterProcessionOptionLebel.matterday, editor: DaysEditor },
                                                       { field: "SettlementStatusRequired", title: MatterProcessionOptionLebel.settlementstatus, editor: SettlementSelectionEditor },
                                                       { field: "AttorneyRatingRequired", title: MatterProcessionOptionLebel.AttorneyRating, editor: AttorneySelectionEditor },
                                                       {
                                                           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                         {
                                                             name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                             click: function (e) {  //add a click event listener on the delete button
                                                                 e.preventDefault();
                                                                 e.stopPropagation();
                                                                 var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                 var dataItem = $('#MatterProcessingGrid').data('kendoGrid').dataItem(selectedrow);
                                                                 bootbox.dialog({
                                                                     message: MatterProcessionOptionLebel.deleteConfirmation + " " + dataItem.Division + "?",
                                                                     title: MatterProcessionOptionLebel.MsgTitle,
                                                                     buttons: {
                                                                         Yes: {
                                                                             label: "Yes",
                                                                             callback: function () {
                                                                                 $.ajax({
                                                                                     url: deleteMatterOptionsAPI,
                                                                                     dataType: "json",
                                                                                     data: {
                                                                                         Envid: _envid,
                                                                                         MatterOptionId: dataItem.MatterProcessingOptionId
                                                                                     },
                                                                                     async: false,
                                                                                     cache: false,
                                                                                     success: function (result) {

                                                                                         var grid = $("#MatterProcessingGrid").data("kendoGrid");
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
        $scope.MatterProcessingGridOptions.autoBind = true;
        $scope.MatterProcessingGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };//for inline editing
        $scope.MatterProcessingGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.MatterProcessingGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }
        $scope.MatterProcessingGridOptions.dataBound = function (e) {
            preventAction = false;
            commonLssService.CheckGrid('Matter Processing Option Grid Export', 'MatterProcessingGrid');
        }
        $scope.MatterProcessingGridOptions.cancel = function (e) {
            preventAction = false;
        }
        //Load Division dropdown while adding 
        function DivisionDropDownEditor(container, options) {
            var varDivisionID = options.model.DivisionID;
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
                    result.unshift({ "DivisionID": 0, "Division": "ALL" });

                    Divisiondatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.Divisiondatasource = new kendo.data.DataSource({
                data: Divisiondatasource
            });

            $('<input id="DivisionID"  name="DivisionID"   data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataSource: $scope.Divisiondatasource,
                    dataTextField: "Division",
                    dataValueField: "DivisionID",
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#DivisionID').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.DivisionID === varDivisionID;
                            });
                            if ($('#DivisionID').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#DivisionID').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
            if (options.model.MatterProcessingOptionId == "") {
                $("#DivisionID").data("kendoDropDownList").select(0);
            }
            //  $('#DivisionID').data("kendoDropDownList").unbind("change");
            $('#DivisionID').data("kendoDropDownList").bind("change", $scope.DivisionDropDownLisOnChange);

        };

        $scope.DivisionDropDownLisOnChange = function () {
            var divisionid = $('#DivisionID').data("kendoDropDownList").value();
            if (divisionid == "")
                divisionid = 0;
            var child = $('#OfficeID').data().kendoDropDownList;
            child.enable(true);

            $("#OfficeID").val("").data("kendoDropDownList").text("");
            var opportunity = $("#OfficeID").data("kendoDropDownList");
            opportunity.dataSource.read({
                Envid: _envid,
                DivisionId: divisionid,
                Empid: Empid
            });

            var childLOB = $('#LOBDrop').data().kendoDropDownList;
            childLOB.enable(true);


            $("#LOBDrop").val("").data("kendoDropDownList").text("");
            var oLOBDrop = $("#LOBDrop").data("kendoDropDownList");
            oLOBDrop.dataSource.read({
                iEnvid: _envid,
                iDivision: divisionid
            });


        }


        function OfficeDropDownEditor(container, options) {
            var divisionid = options.model.DivisionID;;
            var divisionOfficeid = options.model.OfficeID;

            if (divisionid == "")
                divisionid = 0;

            $('<input id="OfficeID" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({

                    dataTextField: "Office",
                    dataValueField: "OfficeID",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: {
                        transport: {
                            read: {
                                url: getDivisionOfficeAPI,
                                data: {
                                    Envid: _envid,
                                    DivisionId: divisionid,
                                    Empid: Empid,
                                }

                            }
                        },
                        requestEnd: function (e) {
                            e.response.unshift({
                                Office: "All", OfficeID: 0
                            });

                        }
                    },
                    //dataSource: [{ LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: 0 }],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#OfficeID').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.OfficeID === divisionOfficeid;
                            });

                            if ($('#OfficeID').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#OfficeID').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
        }


         function LOBDropDownEditor(container, options) {
            var divisionid = options.model.DivisionID;;
            var divisionLineBusinesscd = options.model.DivisionLineBusinessCD;

            if (divisionid == "")
                divisionid = 0;

            $('<input id="LOBDrop" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({

                    dataTextField: "Description",
                    dataValueField: "Code",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: {
                        transport: {
                            read: {
                                url: getLOBDivisionAPI,
                                data: {
                                    iEnvid: _envid,
                                    iMatterId: -1,
                                    iDivision: divisionid
                                }

                            }
                        },
                        requestEnd: function (e) {
                            e.response.unshift({
                                Description: "All", Code: ""
                            });

                        }
                    },
                    //dataSource: [{ LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: 0 }],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#LOBDrop').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.Code === divisionLineBusinesscd;
                            });

                            if ($('#LOBDrop').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#LOBDrop').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
         }

       




        function ClaimsInterfaceSelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.ClaimsInterfaceExistsInd = "N"
            }
            $('<label class="label-tmpl-radio">' +
                            '<label><input name="ClaimsInterfaceExistsInd" id="Y" type="radio" ng-model="ClaimsInterfaceExistsInd"  value="Y" />Yes</label>' +
                            '<label><input name="ClaimsInterfaceExistsInd" id="N" type="radio" ng-model="ClaimsInterfaceExistsInd"  value="N"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }
        function PlanningSelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.PlanningRequiredInd = "N"
            }
            $('<label class="label-tmpl-radio">' +
                          '<label><input name="PlanningRequiredInd" id="Y" type="radio" ng-model="PlanningRequiredInd"  value="Y" />Yes</label>' +
                          '<label><input name="PlanningRequiredInd" id="N" type="radio" ng-model="PlanningRequiredInd"  value="N"  />No</label>' +
                      '</label>')
              .appendTo(container);
        }
        function StaffingSelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.StaffingRequiredInd = "N"
            }
            $('<label class="label-tmpl-radio">' +
                            '<label><input name="StaffingRequiredInd" id="Y" type="radio" ng-model="StaffingRequiredInd"  value="Y" />Yes</label>' +
                            '<label><input name="StaffingRequiredInd" id="N" type="radio" ng-model="StaffingRequiredInd"  value="N"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }
        function BudgetSelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.BudgetRequiredInd = "N"
            }
            $('<label class="label-tmpl-radio">' +
                           '<label><input name="BudgetRequiredInd" id="Y" type="radio" ng-model="BudgetRequiredInd"  value="Y" />Yes</label>' +
                           '<label><input name="BudgetRequiredInd" id="N" type="radio" ng-model="BudgetRequiredInd"  value="N"  />No</label>' +
                       '</label>')
               .appendTo(container);
        }
        function SettlementSelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.SettlementStatusRequired = "N"
            }
            $('<label class="label-tmpl-radio">' +
                          '<label><input name="SettlementStatusRequired" id="Y" type="radio" ng-model="SettlementStatusRequired"  value="Y" />Yes</label>' +
                          '<label><input name="SettlementStatusRequired" id="N" type="radio" ng-model="SettlementStatusRequired"  value="N"  />No</label>' +
                      '</label>')
              .appendTo(container);
        }
        function AttorneySelectionEditor(container, options) {
            if (options.model.MatterProcessingOptionId == "") {
                options.model.AttorneyRatingRequired = "N"
            }
            $('<label class="label-tmpl-radio">' +
                            '<label><input name="AttorneyRatingRequired" id="Y" type="radio" ng-model="AttorneyRatingRequired"  value="Y" />Yes</label>' +
                            '<label><input name="AttorneyRatingRequired" id="N" type="radio" ng-model="AttorneyRatingRequired"  value="N"  />No</label>' +
                        '</label>')
                .appendTo(container);
        }
        function DaysEditor(container, options) {
            $('<input type ="number" name="MatterManagementDays" required  class="k-input k-textbox" style="width: 80%;" data-text-field="0" min="0" max="999" data-required-msg="Matter Management Days cannot be blank" data-value-field="MatterManagementDays" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        function CheckDuplicateMatterOptions(options, officeid, divisionid, LineOfBusinessCd) {
            var DivisionIDdropdown = $("#DivisionID").data("kendoDropDownList");
            var division = "";
            if (divisionid == 0) {
                division = "ALL"
            }
            else
                division = DivisionIDdropdown.text();

            if (options.data.MatterProcessingOptionId == "")
                options.data.MatterProcessingOptionId = -1;
            var res = false;

            $.ajax({
                url: checkDuplicateMatterOptionsAPI,
                dataType: "json",
                data: {
                    Envid: _envid,
                    divisionId: divisionid,
                    officeid: officeid,
                    firmid: options.data.FirmId,
                    matterid: options.data.MatterId,
                    MatterOptionId: options.data.MatterProcessingOptionId,
                    empId: Empid,
                    lobCD: LineOfBusinessCd
                },
                async: false,
                cache: false,
                success: function (result)
                {
                    if (result == "T") {
                        bootbox.alert({ message: MatterProcessionOptionLebel.duplicateusergrop1 + " " + division + " " + MatterProcessionOptionLebel.duplicateusergrop2, title: MatterProcessionOptionLebel.MsgTitle });

                    }
                    else
                        res = true;
                },
                error: function (result) {

                }
            });
            return res;
        }



        function isNumeric(sNum) {
            var nKey = '0123456789';
            for (var i = 0; i < sNum.length; i++) {
                if (nKey.indexOf(sNum.charAt(i)) == -1) {
                    return false;
                }
            }
            return true;
        }
    }

})();
